import { db } from "../../config/db.js";
import { ObjectId } from "mongodb";
export const orderCollection = db.collection("orders");
