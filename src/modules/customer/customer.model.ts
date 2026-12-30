import { ObjectId } from "mongodb";
import { orderCollection } from "../order/order.model.ts";

// Get Customer Orders
const getCustomerOrdersFromDB = async (customerId: string) => {
  const userId = new ObjectId(customerId);

  return await orderCollection
    .find({ userId })
    .sort({ createdAt: -1 })
    .toArray();
};

// 1. Total Orders
export const getTotalOrdersByCustomerFromDB = async (
  customerId: string
) => {
  return await orderCollection.countDocuments({
    userId: new ObjectId(customerId),
  });
};

// 2. Pending Orders
export const getPendingOrdersByCustomerFromDB = async (
  customerId: string
) => {
  return await orderCollection.countDocuments({
    userId: new ObjectId(customerId),
    orderStatus: "pending",
  });
};

// 3. Completed Orders
export const getCompletedOrdersByCustomerFromDB = async (
  customerId: string
) => {
  return await orderCollection.countDocuments({
    userId: new ObjectId(customerId),
    orderStatus: "delivered",
  });
};

// 4. Cancelled Orders
export const getCancelledOrdersByCustomerFromDB = async (
  customerId: string
) => {
  return await orderCollection.countDocuments({
    userId: new ObjectId(customerId),
    orderStatus: "cancelled",
  });
};

// 5. Recent Orders
export const getRecentOrdersByCustomerFromDB = async (
  customerId: string
) => {
  const orders = await getCustomerOrdersFromDB(customerId);

  return orders.slice(0, 5);
};