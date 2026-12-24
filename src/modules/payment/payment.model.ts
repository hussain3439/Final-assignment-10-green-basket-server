
import { db } from "../../config/db.ts"
import { ObjectId } from "mongodb"

export interface IPayment {
  _id?: ObjectId
  userId: ObjectId
  orderId: ObjectId
  amount: number
  currency: string
  stripeSessionId: string
  paymentStatus: "pending" | "paid" | "failed"
  createdAt: Date
}

export const paymentCollection = db.collection<IPayment>("payments")
