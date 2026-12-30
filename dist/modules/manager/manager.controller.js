import { getTotalProductsManager, getAvailableProductsManager, getLowStockProductsManager, getOutOfStockProductsManager, getTotalOrdersManager, getPendingOrdersManager, getDeliveredOrdersManager, getTotalRevenueManager, } from "./manager.service.js";
export const getManagerStatsController = async (req, res) => {
    try {
        // Get authenticated manager ID from middleware
        const storeManagerId = res.locals.user.id;
        // Get all manager statistics
        const totalProducts = await getTotalProductsManager(storeManagerId);
        const availableProducts = await getAvailableProductsManager(storeManagerId);
        const lowStockProducts = await getLowStockProductsManager(storeManagerId);
        const outOfStockProducts = await getOutOfStockProductsManager(storeManagerId);
        const totalOrders = await getTotalOrdersManager(storeManagerId);
        const pendingOrders = await getPendingOrdersManager(storeManagerId);
        const completedOrders = await getDeliveredOrdersManager(storeManagerId);
        const totalSales = await getTotalRevenueManager(storeManagerId);
        // Send response
        res.status(200).send({
            success: true,
            message: "Manager stats fetched successfully",
            data: {
                totalProducts,
                availableProducts,
                lowStockProducts,
                outOfStockProducts,
                totalOrders,
                pendingOrders,
                completedOrders,
                totalSales,
            },
        });
    }
    catch (error) {
        console.error("Manager stats error:", error);
        res.status(500).send({
            success: false,
            message: "Failed to fetch manager stats",
        });
    }
};
