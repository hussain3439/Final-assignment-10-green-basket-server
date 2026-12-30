import { getAllManagers, updateManagerStatus, getTotalCustomers, getTotalManagers, getTotalStores, getTotalProducts, getTotalOrders, getPendingOrders, getDeliveredOrders, getTotalRevenue, getAllTransactions, } from "./admin.service.js";
// Get All Managers
export const getAllManagersController = async (req, res) => {
    try {
        const managers = await getAllManagers();
        res.status(200).send({
            success: true,
            message: "Managers fetched successfully",
            data: managers,
        });
    }
    catch (error) {
        console.error("Get managers error:", error);
        res.status(500).send({
            success: false,
            message: "Failed to fetch managers",
        });
    }
};
// Admin Dashboard Statistics
export const getStatsController = async (req, res) => {
    try {
        const totalCustomers = await getTotalCustomers();
        const totalManagers = await getTotalManagers();
        const totalStores = await getTotalStores();
        const totalProducts = await getTotalProducts();
        const totalOrders = await getTotalOrders();
        const totalPendingOrders = await getPendingOrders();
        const totalDeliveredOrders = await getDeliveredOrders();
        const totalRevenue = await getTotalRevenue();
        res.status(200).send({
            success: true,
            message: "Statistics fetched successfully",
            data: {
                totalCustomers,
                totalManagers,
                totalStores,
                totalProducts,
                totalOrders,
                totalPendingOrders,
                totalDeliveredOrders,
                totalRevenue,
            },
        });
    }
    catch (error) {
        console.error("Admin stats error:", error);
        res.status(500).send({
            success: false,
            message: "Failed to fetch statistics",
        });
    }
};
// Get All Transactions
export const getAllTransactionsController = async (req, res) => {
    try {
        const transactions = await getAllTransactions();
        res.status(200).send({
            success: true,
            message: "Transactions fetched successfully",
            data: transactions,
        });
    }
    catch (error) {
        console.error("Get transactions error:", error);
        res.status(500).send({
            success: false,
            message: "Failed to fetch transactions",
        });
    }
};
// Update Manager Status
export const updateManagerStatusController = async (req, res) => {
    try {
        const id = req.params.id;
        const { status } = req.body;
        if (status !== "active" && status !== "inactive") {
            res.status(400).send({
                success: false,
                message: "Invalid status",
            });
            return;
        }
        const result = await updateManagerStatus(id, status);
        if (!result || result.matchedCount === 0) {
            res.status(404).send({
                success: false,
                message: "Manager not found",
            });
            return;
        }
        res.status(200).send({
            success: true,
            message: "Manager status updated successfully",
        });
    }
    catch (error) {
        console.error("Update manager status error:", error);
        res.status(500).send({
            success: false,
            message: "Failed to update manager status",
        });
    }
};
