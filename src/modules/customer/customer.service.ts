import {
  getTotalOrdersByCustomerFromDB,
  getPendingOrdersByCustomerFromDB,
  getCompletedOrdersByCustomerFromDB,
  getCancelledOrdersByCustomerFromDB,
  getRecentOrdersByCustomerFromDB,
} from "./customer.model.ts";

// 1. Total Orders
export const getTotalOrdersByCustomer = async (
  customerId: string
) => {
  return await getTotalOrdersByCustomerFromDB(customerId);
};

// 2. Pending Orders
export const getPendingOrdersByCustomer = async (
  customerId: string
) => {
  return await getPendingOrdersByCustomerFromDB(customerId);
};

// 3. Completed Orders
export const getCompletedOrdersByCustomer = async (
  customerId: string
) => {
  return await getCompletedOrdersByCustomerFromDB(customerId);
};

// 4. Cancelled Orders
export const getCancelledOrdersByCustomer = async (
  customerId: string
) => {
  return await getCancelledOrdersByCustomerFromDB(customerId);
};

// 5. Recent Orders
export const getRecentOrdersByCustomer = async (
  customerId: string
) => {
  return await getRecentOrdersByCustomerFromDB(customerId);
};