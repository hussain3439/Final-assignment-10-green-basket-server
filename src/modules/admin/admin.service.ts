
import { getAllManagersFromDB } from "./admin.model.ts";

import {
  updateManagerStatusInDB,
  revokeManagerSessionsFromDB,
  getTotalCustomersFromDB,
  getTotalManagersFromDB,
  getTotalStoresFromDB,
  getTotalProductsFromDB,
  getTotalOrdersFromDB,
  getPendingOrdersFromDB,
  getDeliveredOrdersFromDB,
  getTotalRevenueFromDB,
  getAllTransactionsFromDB,
} from "./admin.model.ts";

// Get All Managers
export const getAllManagers = async () => {
  const managers = await getAllManagersFromDB();

  return managers.map((manager) => ({
    ...manager,
    status: manager.status ?? "active",
  }));
};

// Admin Dashboard Statistics
export const getTotalCustomers = async () => {
  return await getTotalCustomersFromDB();
};

export const getTotalManagers = async () => {
  return await getTotalManagersFromDB();
};

export const getTotalStores = async () => {
  return await getTotalStoresFromDB();
};

export const getTotalProducts = async () => {
  return await getTotalProductsFromDB();
};

export const getTotalOrders = async () => {
  return await getTotalOrdersFromDB();
};

export const getPendingOrders = async () => {
  return await getPendingOrdersFromDB();
};

export const getDeliveredOrders = async () => {
  return await getDeliveredOrdersFromDB();
};

export const getTotalRevenue = async () => {
  return await getTotalRevenueFromDB();
};

// Get All Transactions
export const getAllTransactions = async () => {
  return await getAllTransactionsFromDB();
};

// Update Manager Status
export const updateManagerStatus = async (
  id: string,
  status: string
) => {
  const result = await updateManagerStatusInDB(id, status);

  if (result.matchedCount === 0) {
    return null;
  }

  if (status === "inactive") {
    await revokeManagerSessionsFromDB(id);
  }

  return result;
};
