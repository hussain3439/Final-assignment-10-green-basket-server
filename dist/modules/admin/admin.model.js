import { db } from "../../config/db.js";
import { ObjectId } from "mongodb";
import { orderCollection } from "../order/order.model.js";
import { paymentCollection } from "../payment/payment.model.js";
const userCollection = db.collection("user");
const productCollection = db.collection("products");
const sessionCollection = db.collection("session");
// Get All Managers
export const getAllManagersFromDB = async () => {
    const managers = await userCollection
        .find({ role: "manager" }, {
        projection: {
            name: 1,
            email: 1,
            image: 1,
            role: 1,
            status: 1,
            createdAt: 1,
        },
    })
        .toArray();
    return managers;
};
// Get Total Customers
export const getTotalCustomersFromDB = async () => {
    return await userCollection.countDocuments({
        role: "customer",
    });
};
// Get Total Managers
export const getTotalManagersFromDB = async () => {
    return await userCollection.countDocuments({
        role: "manager",
    });
};
// Get Total Stores
export const getTotalStoresFromDB = async () => {
    const storeNames = await productCollection.distinct("storeName");
    return storeNames.length;
};
// Get Total Products
export const getTotalProductsFromDB = async () => {
    return await productCollection.countDocuments({});
};
// Get Total Orders
export const getTotalOrdersFromDB = async () => {
    return await orderCollection.countDocuments({});
};
// Get Pending Orders
export const getPendingOrdersFromDB = async () => {
    return await orderCollection.countDocuments({
        orderStatus: "pending",
    });
};
// Get Delivered Orders
export const getDeliveredOrdersFromDB = async () => {
    return await orderCollection.countDocuments({
        orderStatus: "delivered",
    });
};
// Get All Transactions
export const getAllTransactionsFromDB = async () => {
    const transactions = await paymentCollection
        .find({})
        .sort({ createdAt: -1 })
        .toArray();
    return transactions;
};
// Get Total Revenue
export const getTotalRevenueFromDB = async () => {
    const result = await paymentCollection
        .aggregate([
        {
            $match: {
                paymentStatus: "paid",
            },
        },
        {
            $group: {
                _id: null,
                total: {
                    $sum: "$amount",
                },
            },
        },
    ])
        .toArray();
    return result.length > 0 ? result[0].total : 0;
};
// Update Manager Status
export const updateManagerStatusInDB = async (id, status) => {
    const result = await userCollection.updateOne({
        _id: new ObjectId(id),
        role: "manager",
    }, {
        $set: { status },
    });
    return result;
};
// Revoke Manager Sessions
export const revokeManagerSessionsFromDB = async (id) => {
    const result = await sessionCollection.deleteMany({
        userId: new ObjectId(id),
    });
    return result;
};
