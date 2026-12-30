import { ObjectId } from "mongodb";
import Stripe from "stripe";
import { orderCollection } from "./order.model.js";
import { cartCollection } from "../carts/cart.model.js";
import { productCollectin } from "../products/products.model.js";
import { stripe } from "../payment/payment.service.js";
import { paymentCollection } from "../payment/payment.model.js";
const createOrder = async (userId, customerName, contactNumber, deliveryAddress) => {
    const customerId = new ObjectId(userId);
    // ১. Cart থেকে product আনা
    const carts = await cartCollection.find({ userId: customerId }).toArray();
    if (carts.length === 0)
        throw new Error("Your cart is empty");
    const products = [];
    let totalQuantity = 0;
    let totalPrice = 0;
    // ২. প্রতিটি product-এর তথ্য নেওয়া ও total হিসাব করা
    for (const item of carts) {
        const product = await productCollectin.findOne({ _id: item.productId });
        if (!product)
            throw new Error("Product not found");
        const discount = product.discountedPrice;
        const price = discount && discount > 0 && discount < product.price ? discount : product.price;
        products.push({
            productId: item.productId,
            productName: product.productName,
            productImage: product.productImage,
            storeName: product.storeName,
            price,
            quantity: item.quantity,
            status: "pending",
        });
        totalQuantity += item.quantity;
        totalPrice += price * item.quantity;
    }
    // ৩. Order save করা
    const newOrder = {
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
    };
    const result = await orderCollection.insertOne(newOrder);
    return { ...newOrder, _id: result.insertedId };
};
// Client-এর নিজের order গুলো নেওয়া (নতুন أولে)
const getMyOrders = async (userId) => {
    const customerId = new ObjectId(userId);
    const orders = await orderCollection
        .find({ userId: customerId })
        .sort({ createdAt: -1 })
        .toArray();
    return orders;
};
// Order cancel করা (শুধু pending এবং unpaid-order ক্যানসেল করা যাবে)
const cancelOrder = async (orderId, userId) => {
    if (!ObjectId.isValid(orderId))
        throw new Error("Invalid order ID");
    const customerId = new ObjectId(userId);
    const order = await orderCollection.findOne({
        _id: new ObjectId(orderId),
        userId: customerId,
    });
    if (!order)
        throw new Error("Order not found");
    if (order.orderStatus !== "pending")
        throw new Error("Only pending orders can be cancelled");
    if (order.paymentStatus !== "unpaid")
        throw new Error("Only unpaid orders can be cancelled");
    if (order.products.some((p) => p.status && p.status !== "pending"))
        throw new Error("A store has already started processing this order");
    await orderCollection.updateOne({ _id: new ObjectId(orderId) }, { $set: { orderStatus: "cancelled" } });
    // পেন্ডিং Stripe সেশন expire করা যেন পরের দিন পেমেন্ট করা না যায়
    const payment = await paymentCollection.findOne({
        orderId: new ObjectId(orderId),
        paymentStatus: "pending",
    });
    if (payment?.stripeSessionId) {
        try {
            await stripe.checkout.sessions.expire(payment.stripeSessionId);
        }
        catch {
            // Stripe সেশন এক্সপاহয়ে গেলে এগুলো বাদ দিয়া যাবে
        }
        await paymentCollection.updateOne({ _id: payment._id }, { $set: { paymentStatus: "failed" } });
    }
    return {
        ...order,
        orderStatus: "cancelled",
    };
};
// Status কোনটার পর কোনটা
const flow = ["pending", "confirmed", "processing", "ready_for_delivery", "out_for_delivery", "delivered"];
// Manager-এর তৈরি করা product-এর ID
const getMyProductIds = async (storeManagerId) => {
    const products = await productCollectin.find({ storeManagerId }).toArray();
    return products.map((p) => p._id.toString());
};
// Total quantity ও price হিসাব
const getTotals = (items) => {
    let totalQuantity = 0;
    let totalPrice = 0;
    for (const item of items) {
        totalQuantity += item.quantity;
        totalPrice += item.price * item.quantity;
    }
    return { totalQuantity, totalPrice };
};
// Manager শুধু নিজের product দেখবে
const getStoreOrders = async (storeManagerId) => {
    const myIds = await getMyProductIds(storeManagerId);
    const allOrders = await orderCollection.find().sort({ createdAt: -1 }).toArray();
    const orders = [];
    for (const order of allOrders) {
        const myItems = order.products.filter((p) => myIds.includes(p.productId.toString()));
        if (myItems.length === 0)
            continue; // আমার product নেই, তাই বাদ
        let orderStatus = myItems[0].status || order.orderStatus;
        if (order.orderStatus === "cancelled")
            orderStatus = "cancelled";
        orders.push({ ...order, products: myItems, ...getTotals(myItems), orderStatus });
    }
    return { orders, total: orders.length };
};
// Manager শুধু নিজের product-এর status বদলাবে
const updateOrderStatus = async (orderId, storeManagerId, newStatus) => {
    const status = newStatus;
    // ১. Order ও নিজের product খোঁজা
    const order = await orderCollection.findOne({ _id: new ObjectId(orderId) });
    if (!order)
        throw new Error("Order not found");
    if (order.orderStatus === "cancelled")
        throw new Error("Order is already cancelled");
    const myIds = await getMyProductIds(storeManagerId);
    const myItems = order.products.filter((p) => myIds.includes(p.productId.toString()));
    if (myItems.length === 0)
        throw new Error("This order has no product from your store");
    const current = myItems[0].status || order.orderStatus;
    if (current === "cancelled")
        throw new Error("Your products are already cancelled");
    // ২. এই পরিবর্তন করা যাবে কিনা
    if (status === "cancelled") {
        if (order.paymentStatus === "paid")
            throw new Error("Paid orders cannot be cancelled");
        if (current !== "pending" && current !== "confirmed")
            throw new Error("Only pending or confirmed products can be cancelled");
        // পুরনো payment link বন্ধ করা, কারণ total বদলাবে
        const payments = await paymentCollection
            .find({ orderId: order._id, paymentStatus: "pending" })
            .toArray();
        for (const payment of payments) {
            const session = await stripe.checkout.sessions.retrieve(payment.stripeSessionId);
            if (session.payment_status === "paid")
                throw new Error("Customer has already paid");
            if (session.status === "open")
                await stripe.checkout.sessions.expire(session.id);
            await paymentCollection.updateOne({ _id: payment._id }, { $set: { paymentStatus: "failed" } });
        }
    }
    else if (flow.indexOf(status) !== flow.indexOf(current) + 1) {
        throw new Error(`Cannot change status from ${current} to ${status}`);
    }
    // ৩. নিজের product-এর status বদলানো
    for (const item of myItems)
        item.status = status;
    // ৪. পুরো order-এর status = সবচেয়ে পিছিয়ে থাকা product-এর status
    const active = order.products.filter((p) => p.status !== "cancelled");
    const steps = active.map((p) => flow.indexOf(p.status || order.orderStatus));
    const orderStatus = active.length === 0 ? "cancelled" : flow[Math.min(...steps)];
    // ৫. Save করা (cancel হলে total-ও কমবে)
    const changes = {
        products: order.products,
        orderStatus,
        ...(status === "cancelled" ? getTotals(active) : {}),
    };
    await orderCollection.updateOne({ _id: order._id }, { $set: changes });
    return { ...order, ...changes };
};
export default { createOrder, getMyOrders, cancelOrder, getStoreOrders, updateOrderStatus };
