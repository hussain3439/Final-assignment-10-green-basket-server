import Stripe from "stripe";
import { ObjectId } from "mongodb";
import { orderCollection } from "../order/order.model.ts";
import { paymentCollection } from "./payment.model.ts";
import { cartCollection } from "../carts/cart.model.ts";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const createCheckoutSession = async (orderId: string, userId: string) => {
  if (!ObjectId.isValid(orderId)) {
    throw new Error("Invalid order ID");
  }

  const order = await orderCollection.findOne({
    _id: new ObjectId(orderId),
    userId: new ObjectId(userId),
  });

  if (!order) throw new Error("Order not found");

  if (order.paymentStatus === "paid") {
    throw new Error("Order already paid");
  }

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] =
    order.products.map((product) => ({
      price_data: {
        currency: "bdt",
        product_data: {
          name: product.productName,
        },
        unit_amount: Math.round(product.price * 100),
      },
      quantity: product.quantity,
    }));

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: lineItems,
    success_url: `${process.env.FRONTEND_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.FRONTEND_URL}/payment?cancelled=true`,
    metadata: {
      orderId: order._id!.toString(),
      userId,
    },
  });

  await paymentCollection.insertOne({
    userId: new ObjectId(userId),
    orderId: order._id!,
    amount: order.totalPrice,
    currency: "bdt",
    stripeSessionId: session.id,
    paymentStatus: "pending",
    createdAt: new Date(),
  });

  return { url: session.url };
};

// Verify Stripe Checkout Session
const verifyCheckoutSession = async (sessionId: string, userId: string) => {
  const session = await stripe.checkout.sessions.retrieve(sessionId);

  // Find payment record
const payment = await paymentCollection.findOne({
  stripeSessionId: sessionId,
  userId: new ObjectId(userId),
})

if (!payment) {
  throw new Error("Payment record not found")
}

// Already verified
if (payment.paymentStatus === "paid") {
  return {
    success: true,
    message: "Payment already verified",
    orderId: payment.orderId.toString(),
  }
}
  // Check session owner
  if (session.metadata?.userId !== userId) {
    throw new Error("Invalid payment session");
  }

  // Check payment status
  if (session.payment_status !== "paid") {
    return {
      success: false,
      message: "Payment is not completed",
    };
  }

  const orderId = session.metadata?.orderId;
  if (payment.orderId.toString() !== orderId) {
  throw new Error("Payment order mismatch")
}

  if (!orderId || !ObjectId.isValid(orderId)) {
    throw new Error("Invalid order information");
  }

  // Update order payment status
  const orderResult = await orderCollection.updateOne(
    {
      _id: new ObjectId(orderId),
      userId: new ObjectId(userId),
    },
    {
      $set: {
        paymentStatus: "paid",
      },
    },
  );

  if (orderResult.matchedCount === 0) {
    throw new Error("Order not found");
  }

  // Update payment record
  await paymentCollection.updateOne(
    {
      stripeSessionId: sessionId,
      userId: new ObjectId(userId),
    },
    {
      $set: {
        paymentStatus: "paid",
      },
    },
  );
  // Clear customer's cart
  await cartCollection.deleteMany({
    userId: new ObjectId(userId),
  });

  return {
    success: true,
    message: "Payment verified successfully",
    orderId,
  };
};

export default {
  createCheckoutSession,
  verifyCheckoutSession,
};
