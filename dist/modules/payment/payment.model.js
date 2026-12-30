import { db } from "../../config/db.js";
import { ObjectId } from "mongodb";
export const paymentCollection = db.collection("payments");
