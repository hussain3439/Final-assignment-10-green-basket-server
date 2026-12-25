import { ObjectId } from "mongodb"
import Stripe from "stripe"
import { orderCollection, type IOrder } from "./order.model.ts"
import { cartCollection } from "../carts/cart.model.ts"
import { productCollectin } from "../products/products.model.ts"
import { stripe } from "../payment/payment.service.ts"
import { paymentCollection } from "../payment/payment.model.ts"

const createOrder = async (
  userId: string,
  customerName: string,
  contactNumber: string,
  deliveryAddress: string
) => {
  const customerId = new ObjectId(userId)

  // ১. Cart থেকে product আনা
  const carts = await cartCollection.find({ userId: customerId }).toArray()
  if (carts.length === 0) throw new Error("Your cart is empty")

  const products = []
  let totalQuantity = 0
  let totalPrice = 0

  // ২. প্রতিটি product-এর তথ্য নেওয়া ও total হিসাব করা
  for (const item of carts) {
    const product = await productCollectin.findOne({ _id: item.productId })
    if (!product) throw new Error("Product not found")

    const discount = product.discountedPrice
    const price =
      discount && discount > 0 && discount < product.price ? discount : product.price

    products.push({
      productId: item.productId,
      productName: product.productName,
      productImage: product.productImage,
      storeName: product.storeName,
      price,
      quantity: item.quantity,
    })

    totalQuantity += item.quantity
    totalPrice += price * item.quantity
  }

  // ৩. Order save করা
  const newOrder: IOrder = {
    userId: customerId,
    customerName,
    contactNumber,
    deliveryAddress,
    products,
    totalQuantity,
    totalPrice,
    paymentStatus: "unpaid",
    orderStatus: "pending",
    createdAt: new Date(),
  }

  const result = await orderCollection.insertOne(newOrder)

  return { ...newOrder, _id: result.insertedId }
}

// Client-এর নিজের order গুলো নেওয়া (নতুন أولে)
const getMyOrders = async (userId: string) => {
  const customerId = new ObjectId(userId)

  const orders = await orderCollection
    .find({ userId: customerId })
    .sort({ createdAt: -1 })
    .toArray()

  return orders
}

// Order cancel করা (শুধু pending এবং unpaid-order ক্যানসেল করা যাবে)
const cancelOrder = async (orderId: string, userId: string) => {
  if (!ObjectId.isValid(orderId)) throw new Error("Invalid order ID")

  const customerId = new ObjectId(userId)

  const order = await orderCollection.findOne({
    _id: new ObjectId(orderId),
    userId: customerId,
  })
  if (!order) throw new Error("Order not found")

  if (order.orderStatus !== "pending")
    throw new Error("Only pending orders can be cancelled")
  if (order.paymentStatus !== "unpaid")
    throw new Error("Only unpaid orders can be cancelled")

  await orderCollection.updateOne(
    { _id: new ObjectId(orderId) },
    { $set: { orderStatus: "cancelled" } }
  )

  // পেন্ডিং Stripe সেশন expire করা যেন পরের দিন পেমেন্ট করা না যায়
  const payment = await paymentCollection.findOne({
    orderId: new ObjectId(orderId),
    paymentStatus: "pending",
  })

  if (payment?.stripeSessionId) {
    try {
      await stripe.checkout.sessions.expire(payment.stripeSessionId)
    } catch {
      // Stripe সেশন এক্সপاহয়ে গেলে এগুলো বাদ দিয়া যাবে
    }
    await paymentCollection.updateOne(
      { _id: payment._id },
      { $set: { paymentStatus: "failed" } }
    )
  }

  return {
    ...order,
    orderStatus: "cancelled",
  }
}

// Store Manager-এর নিজের দোকানের order গুলো নেওয়া (শুধু তার দোকানের প্রোডাক্টಗಳು থাকবে)
const getStoreOrders = async (storeManagerId: string) => {
  // ১. ম্যানেজারের দোকানের প্রোডাক্ট গুলোর storeName কালেক্ট করা
  const products = await productCollectin
    .find({ storeManagerId })
    .toArray()

  const storeNames = [...new Set(products.map((p) => p.storeName))]

  if (storeNames.length === 0) {
    return { orders: [], total: 0 }
  }

  // ২. যে অর্ডারগুলোর ভেতরে ম্যানেজারের দোকানের প্রোডাক্ট আছে, সেগুলো নেওয়া (নতুন প্রথমে)
  const orders = await orderCollection
    .find({
      "products.storeName": { $in: storeNames },
    })
    .sort({ createdAt: -1 })
    .toArray()

  // ৩. প্রতিটি অর্ডার থেকে শুধু ম্যানেজারের দোকানের প্রোডাক্ট রাখা ও totaal হিসাব করা
  const filteredOrders = orders.map((order) => {
    const storeProducts = order.products.filter((p: any) =>
      storeNames.includes(p.storeName)
    )

    let storeTotalQuantity = 0
    let storeTotalPrice = 0

    for (const p of storeProducts) {
      storeTotalQuantity += p.quantity
      storeTotalPrice += p.price * p.quantity
    }

    return {
      ...order,
      products: storeProducts,
      totalQuantity: storeTotalQuantity,
      totalPrice: storeTotalPrice,
    }
  })

  return {
    orders: filteredOrders,
    total: filteredOrders.length,
  }
}

// Store Manager-order status update করা
// Store Manager-এর order status update করা
const updateOrderStatus = async (
  orderId: string,
  storeManagerId: string,
  newStatus: string
) => {
  if (!ObjectId.isValid(orderId)) throw new Error("Invalid order ID")

  // ১. Order খোঁজা
  const order = await orderCollection.findOne({ _id: new ObjectId(orderId) })
  if (!order) throw new Error("Order not found")

  // ২. Order-এর সব product ম্যানেজারের দোকানের কিনা যাচাই করা
  const products = await productCollectin.find({ storeManagerId }).toArray()
  const storeNames = [...new Set(products.map((p) => p.storeName))]

  // Debug log (সমস্যা ঠিক হলে মুছে দিও)
  console.log("managerId:", storeManagerId)
  console.log("manager stores:", storeNames)
  console.log("order stores:", order.products.map((p: any) => p.storeName))
  console.log("status:", order.orderStatus, "->", newStatus)

  const allBelongToStore = order.products.every((p: any) =>
    storeNames.includes(p.storeName)
  )
  if (!allBelongToStore) {
    throw new Error("You can only update orders from your own store")
  }

  // ৩. Status change যাচাই করা
  const current = order.orderStatus

  if (newStatus === "cancelled") {
    if (current !== "pending" && current !== "confirmed") {
      throw new Error("Only pending or confirmed orders can be cancelled")
    }
    if (order.paymentStatus !== "unpaid") {
      throw new Error("Only unpaid orders can be cancelled")
    }
  } else {
    const allowed: Record<string, string> = {
      pending: "confirmed",
      confirmed: "processing",
      processing: "ready_for_delivery",
      ready_for_delivery: "out_for_delivery",
      out_for_delivery: "delivered",
    }

    if (allowed[current] !== newStatus) {
      throw new Error(`Cannot change status from ${current} to ${newStatus}`)
    }
  }

  // ৪. Cancel করলে Stripe session expire করা
  if (newStatus === "cancelled") {
    const payment = await paymentCollection.findOne({
      orderId: new ObjectId(orderId),
      paymentStatus: "pending",
    })

    if (payment?.stripeSessionId) {
      try {
        await stripe.checkout.sessions.expire(payment.stripeSessionId)
      } catch {
        // আগেই expire হয়ে থাকলে বাদ
      }
      await paymentCollection.updateOne(
        { _id: payment._id },
        { $set: { paymentStatus: "failed" } }
      )
    }
  }

  // ৫. Order update করা
  const status = newStatus as IOrder["orderStatus"]

  await orderCollection.updateOne(
    { _id: order._id },
    { $set: { orderStatus: status } }
  )

  return { ...order, orderStatus: status }
}

export default { createOrder, getMyOrders, cancelOrder, getStoreOrders, updateOrderStatus }