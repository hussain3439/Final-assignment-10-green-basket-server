
import { db } from "../../config/db.ts"
import { ObjectId } from "mongodb"

export interface IOrder {
  _id?: ObjectId
  userId: ObjectId

  customerName: string
  contactNumber: string
  deliveryAddress: string

  products: {
    productId: ObjectId
    productName: string
    productImage: string
    storeName: string
    price: number
    quantity: number
    status?: IOrder["orderStatus"]
  }[]

  totalQuantity: number
  totalPrice: number

  paymentStatus: "paid" | "unpaid"
  orderStatus:
    | "pending"
    | "confirmed"
    | "processing"
    | "ready_for_delivery"
    | "out_for_delivery"
    | "delivered"
    | "cancelled"

  createdAt: Date
}

export const orderCollection = db.collection<IOrder>("orders")
