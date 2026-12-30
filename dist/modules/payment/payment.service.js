import Stripe from "stripe";
import { ObjectId } from "mongodb";
import { orderCollection } from "../order/order.model.js";
import { paymentCollection } from "./payment.model.js";
import { cartCollection } from "../carts/cart.model.js";
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
// ১. Payment page তৈরি করা
const createCheckoutSession = async (orderId, userId) => {
    const order = await orderCollection.findOne({
        _id: new ObjectId(orderId),
        userId: new ObjectId(userId),
    });
    if (!order)
        throw new Error("Order not found");
    if (order.paymentStatus === "paid")
        throw new Error("Order already paid");
    if (order.orderStatus === "cancelled")
        throw new Error("Cannot pay for cancelled order");
    const session = await stripe.checkout.sessions.create({
        mode: "payment",
        line_items: order.products
            .filter((product) => product.status !== "cancelled")
            .map((product) => ({
            price_data: {
                currency: "bdt",
                product_data: { name: product.productName },
                unit_amount: Math.round(product.price * 100),
            },
            quantity: product.quantity,
        })),
        success_url: `${process.env.FRONTEND_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.FRONTEND_URL}/payment?cancelled=true`,
    });
    await paymentCollection.insertOne({
        userId: new ObjectId(userId),
        orderId: order._id,
        amount: order.totalPrice,
        currency: "bdt",
        stripeSessionId: session.id,
        paymentStatus: "pending",
        createdAt: new Date(),
    });
    return { url: session.url };
};
// ২. Payment হয়েছে কিনা যাচাই করা
const verifyCheckoutSession = async (sessionId, userId) => {
    // এই user-এর payment record খোঁজা
    const payment = await paymentCollection.findOne({
        stripeSessionId: sessionId,
        userId: new ObjectId(userId),
    });
    if (!payment)
        throw new Error("Payment record not found");
    const orderId = payment.orderId.toString();
    if (payment.paymentStatus === "paid") {
        return { success: true, message: "Payment already verified", orderId };
    }
    // Stripe থেকে আসল status জানা
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== "paid") {
        return { success: false, message: "Payment is not completed", orderId };
    }
    // Order update, cart খালি, তারপর payment update
    await orderCollection.updateOne({ _id: payment.orderId }, { $set: { paymentStatus: "paid" } });
    await cartCollection.deleteMany({ userId: new ObjectId(userId) });
    await paymentCollection.updateOne({ _id: payment._id }, { $set: { paymentStatus: "paid" } });
    return { success: true, message: "Payment verified successfully", orderId };
};
export default { createCheckoutSession, verifyCheckoutSession };
