
import { ObjectId } from "mongodb"
import { orderCollection, type IOrder } from "./order.model.ts"
import { cartCollection } from "../carts/cart.model.ts"
import { productCollectin } from "../products/products.model.ts"

const createOrder = async (
  userId: string,
  customerName: string,
  contactNumber: string,
  deliveryAddress: string
) => {

  // Step 1: Customer-এর ID ObjectId-তে convert করছি
  // কারণ MongoDB-তে userId ObjectId হিসেবে save করা আছে
  const customerId = new ObjectId(userId)

  // Step 2: Customer-এর সব cart product নিয়ে আসছি
  // কারণ customer এই product গুলোই order করবে
  const carts = await cartCollection.find({
    userId: customerId,
  }).toArray()

  // Step 3: Cart empty কিনা check করছি
  if (carts.length === 0) {
    throw new Error("Your cart is empty")
  }

  // Step 4: Order-এর product গুলো রাখার জন্য empty array
  const products = []

  // Step 5: Cart-এর প্রতিটি product check করছি
  for (const item of carts) {

    // Database থেকে product খুঁজে বের করছি
    const product = await productCollectin.findOne({
      _id: item.productId,
    })

    // Product পাওয়া না গেলে order হবে না
    if (!product) {
      throw new Error("Product not found")
    }

    // Product-এর original price নিচ্ছি
    let price = product.price

    // Discount থাকলে discounted price নিচ্ছি
    if (
      product.discountedPrice &&
      product.discountedPrice > 0 &&
      product.discountedPrice < product.price
    ) {
      price = product.discountedPrice
    }

    // Order-এর array-তে product-এর information রাখছি
    products.push({
      productId: item.productId,
      productName: product.productName,
      productImage: product.productImage,
      storeName: product.storeName,
      price: price,
      quantity: item.quantity,
    })
  }

  // Step 6: Total quantity এবং total price হিসাব করছি
  let totalQuantity = 0
  let totalPrice = 0

  for (const item of products) {
    totalQuantity = totalQuantity + item.quantity
    totalPrice = totalPrice + item.price * item.quantity
  }

  // Step 7: Customer-এর order information তৈরি করছি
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

  // Step 8: MongoDB-তে order save করছি
  const result = await orderCollection.insertOne(newOrder)

  // Step 9: Save করা order ফেরত দিচ্ছি
  return {
    ...newOrder,
    _id: result.insertedId,
  }
}

export default {
  createOrder,
}
