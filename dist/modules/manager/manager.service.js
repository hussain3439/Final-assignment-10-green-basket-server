import { getTotalProductsByStoreManagerFromDB, getAvailableProductsByStoreManagerFromDB, getLowStockProductsByStoreManagerFromDB, getOutOfStockProductsByStoreManagerFromDB, getTotalOrdersByStoreManagerFromDB, getPendingOrdersByStoreManagerFromDB, getDeliveredOrdersByStoreManagerFromDB, getTotalRevenueByStoreManagerFromDB, } from "./manager.model.js";
// 1. Total Products
export const getTotalProductsManager = async (storeManagerId) => {
    return await getTotalProductsByStoreManagerFromDB(storeManagerId);
};
// 2. Available Products
export const getAvailableProductsManager = async (storeManagerId) => {
    return await getAvailableProductsByStoreManagerFromDB(storeManagerId);
};
// 3. Low Stock Products
export const getLowStockProductsManager = async (storeManagerId) => {
    return await getLowStockProductsByStoreManagerFromDB(storeManagerId);
};
// 4. Out of Stock Products
export const getOutOfStockProductsManager = async (storeManagerId) => {
    return await getOutOfStockProductsByStoreManagerFromDB(storeManagerId);
};
// 5. Total Orders
export const getTotalOrdersManager = async (storeManagerId) => {
    return await getTotalOrdersByStoreManagerFromDB(storeManagerId);
};
// 6. Pending Orders
export const getPendingOrdersManager = async (storeManagerId) => {
    return await getPendingOrdersByStoreManagerFromDB(storeManagerId);
};
// 7. Completed Orders
export const getDeliveredOrdersManager = async (storeManagerId) => {
    return await getDeliveredOrdersByStoreManagerFromDB(storeManagerId);
};
// 8. Total Sales
export const getTotalRevenueManager = async (storeManagerId) => {
    return await getTotalRevenueByStoreManagerFromDB(storeManagerId);
};
