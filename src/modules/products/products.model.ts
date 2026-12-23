import type { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export type ProductUnit =
  | "kg"
  | "gram"
  | "liter"
  | "ml"
  | "piece"
  | "pack"
  | "dozen";

export interface IProduct {
    _id?: ObjectId

  storeManagerId: string;
  storeName: string;

  productName: string;
  description: string;

  productImage: string;

  category: string;

  price: number;
  unit: ProductUnit;

  discountedPrice?: number | null;

  stockQuantity: number;

  createdAt: Date;
  updatedAt: Date;
}
export const productCollectin = db.collection<IProduct>('products')