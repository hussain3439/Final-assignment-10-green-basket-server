import { db } from "../../config/db.ts"
import { ObjectId } from "mongodb"

export interface ICart {
  _id?: ObjectId
  userId: ObjectId
  productId: ObjectId
  productName: string
  productImage: string
  storeName: string
  price: number
  quantity: number
  createdAt: Date
  updatedAt: Date
}

export const cartCollection = db.collection<ICart>("carts")