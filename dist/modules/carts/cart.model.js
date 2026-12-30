import { db } from "../../config/db.js";
import { ObjectId } from "mongodb";
export const cartCollection = db.collection("carts");
