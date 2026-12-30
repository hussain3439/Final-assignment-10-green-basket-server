import orderService from "./order.service.js";
const createOrder = async (req, res) => {
    try {
        const { customerName, contactNumber, deliveryAddress } = req.body;
        const result = await orderService.createOrder(res.locals.user.id, customerName, contactNumber, deliveryAddress);
        res.status(201).send({ success: true, message: "Order created successfully", data: result });
    }
    catch (error) {
        res.status(400).send({ success: false, message: error.message });
    }
};
const getMyOrders = async (req, res) => {
    try {
        const orders = await orderService.getMyOrders(res.locals.user.id);
        res.send({
            success: true,
            message: "Orders fetched successfully",
            data: orders,
        });
    }
    catch (error) {
        res.status(500).send({
            success: false,
            message: error.message,
        });
    }
};
const cancelOrder = async (req, res) => {
    try {
        const { orderId } = req.params;
        const orderIdStr = Array.isArray(orderId) ? orderId[0] : orderId;
        const order = await orderService.cancelOrder(orderIdStr, res.locals.user.id);
        res.send({
            success: true,
            message: "Order cancelled successfully",
            data: order,
        });
    }
    catch (error) {
        const message = error.message;
        const statusCode = message === "Order not found" ||
            message === "Invalid order ID" ||
            message === "Only pending orders can be cancelled" ||
            message === "Only unpaid orders can be cancelled"
            ? 400
            : 500;
        res.status(statusCode).send({ success: false, message });
    }
};
// Store Manager তার দোকানের order গুলো দেখতে পারবে
const getStoreOrders = async (req, res) => {
    try {
        const storeManagerId = res.locals.user.id;
        const result = await orderService.getStoreOrders(storeManagerId);
        res.send({
            success: true,
            message: "Store orders fetched successfully",
            data: result,
        });
    }
    catch (error) {
        res.status(500).send({
            success: false,
            message: error.message,
        });
    }
};
const updateOrderStatus = async (req, res) => {
    try {
        const order = await orderService.updateOrderStatus(req.params.orderId, res.locals.user.id, req.body.status);
        res.send({ success: true, message: "Order status updated successfully", data: order });
    }
    catch (error) {
        res.status(400).send({ success: false, message: error.message });
    }
};
export default { createOrder, getMyOrders, cancelOrder, getStoreOrders, updateOrderStatus };
