
import {
  getTotalProductsByStoreManagerFromDB,
  getAvailableProductsByStoreManagerFromDB,
  getLowStockProductsByStoreManagerFromDB,
  getOutOfStockProductsByStoreManagerFromDB,
  getTotalOrdersByStoreManagerFromDB,
  getPendingOrdersByStoreManagerFromDB,
  getDeliveredOrdersByStoreManagerFromDB,
  getTotalRevenueByStoreManagerFromDB,
} from "./manager.model.ts";

// 1. Total Products
export const getTotalProductsManager = async (
  storeManagerId: string
) => {
  return await getTotalProductsByStoreManagerFromDB(storeManagerId);
};

// 2. Available Products
export const getAvailableProductsManager = async (
  storeManagerId: string
) => {
  return await getAvailableProductsByStoreManagerFromDB(storeManagerId);
};

// 3. Low Stock Products
export const getLowStockProductsManager = async (
  storeManagerId: string
) => {
  return await getLowStockProductsByStoreManagerFromDB(storeManagerId);
};

// 4. Out of Stock Products
export const getOutOfStockProductsManager = async (
  storeManagerId: string
) => {
  return await getOutOfStockProductsByStoreManagerFromDB(storeManagerId);
};

// 5. Total Orders
export const getTotalOrdersManager = async (
  storeManagerId: string
) => {
  return await getTotalOrdersByStoreManagerFromDB(storeManagerId);
};

// 6. Pending Orders
export const getPendingOrdersManager = async (
  storeManagerId: string
) => {
  return await getPendingOrdersByStoreManagerFromDB(storeManagerId);
};

// 7. Completed Orders
export const getDeliveredOrdersManager = async (
  storeManagerId: string
) => {
  return await getDeliveredOrdersByStoreManagerFromDB(storeManagerId);
};

// 8. Total Sales
export const getTotalRevenueManager = async (
  storeManagerId: string
) => {
  return await getTotalRevenueByStoreManagerFromDB(storeManagerId);
};
