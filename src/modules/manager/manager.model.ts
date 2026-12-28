
import { db } from "../../config/db.ts";
import { ObjectId } from "mongodb";
import type { IOrder } from "../order/order.model.ts";
import type { IProduct } from "../products/products.model.ts";

const productCollection = db.collection<IProduct>("products");
const orderCollection = db.collection<IOrder>("orders");

// Get all products belonging to the current manager
const getManagerProductIds = async (storeManagerId: string) => {
  const products = await productCollection
    .find(
      { storeManagerId },
      { projection: { _id: 1 } }
    )
    .toArray();

  return products.map((product) => product._id).filter(
    (id): id is ObjectId => id !== undefined
  );
};

// Get only orders containing this manager's products
const getManagerOrders = async (storeManagerId: string) => {
  const productIds = await getManagerProductIds(storeManagerId);

  if (productIds.length === 0) {
    return [];
  }

  const orders = await orderCollection
    .find({
      products: {
        $elemMatch: {
          productId: { $in: productIds },
        },
      },
    })
    .toArray();

  return orders.map((order) => ({
    ...order,
    products: order.products.filter((product) =>
      productIds.some((id) => id.equals(product.productId))
    ),
  }));
};

// 1. Total Products
export const getTotalProductsByStoreManagerFromDB = async (
  storeManagerId: string
) => {
  return await productCollection.countDocuments({ storeManagerId });
};

// 2. Available Products
export const getAvailableProductsByStoreManagerFromDB = async (
  storeManagerId: string
) => {
  return await productCollection.countDocuments({
    storeManagerId,
    stockQuantity: { $gt: 0 },
  });
};

// 3. Low Stock Products (1 to 10)
export const getLowStockProductsByStoreManagerFromDB = async (
  storeManagerId: string
) => {
  return await productCollection.countDocuments({
    storeManagerId,
    stockQuantity: { $gt: 0, $lte: 10 },
  });
};

// 4. Out of Stock Products
export const getOutOfStockProductsByStoreManagerFromDB = async (
  storeManagerId: string
) => {
  return await productCollection.countDocuments({
    storeManagerId,
    stockQuantity: 0,
  });
};

// 5. Total Orders
export const getTotalOrdersByStoreManagerFromDB = async (
  storeManagerId: string
) => {
  const orders = await getManagerOrders(storeManagerId);

  return orders.length;
};

// 6. Pending Orders
export const getPendingOrdersByStoreManagerFromDB = async (
  storeManagerId: string
) => {
  const orders = await getManagerOrders(storeManagerId);

  return orders.filter((order) => {
    if (order.orderStatus === "cancelled") return false;

    return order.products.some((product) => {
      const effectiveStatus = product.status ?? order.orderStatus;

      return effectiveStatus === "pending";
    });
  }).length;
};

// 7. Completed Orders
export const getDeliveredOrdersByStoreManagerFromDB = async (
  storeManagerId: string
) => {
  const orders = await getManagerOrders(storeManagerId);

  return orders.filter((order) => {
    if (order.orderStatus === "cancelled") return false;

    return order.products.some((product) => {
      const effectiveStatus = product.status ?? order.orderStatus;

      return effectiveStatus === "delivered";
    });
  }).length;
};

// 8. Total Sales
export const getTotalRevenueByStoreManagerFromDB = async (
  storeManagerId: string
) => {
  const orders = await getManagerOrders(storeManagerId);

  let totalRevenue = 0;

  for (const order of orders) {
    if (
      order.paymentStatus !== "paid" ||
      order.orderStatus === "cancelled"
    ) {
      continue;
    }

    for (const product of order.products) {
      const effectiveStatus = product.status ?? order.orderStatus;

      if (effectiveStatus !== "cancelled") {
        totalRevenue += product.price * product.quantity;
      }
    }
  }

  return totalRevenue;
};
