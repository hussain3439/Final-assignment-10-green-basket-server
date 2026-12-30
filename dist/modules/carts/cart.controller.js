import cartService from "./cart.service.js";
import { ObjectId } from "mongodb";
const addToCart = async (req, res) => {
    try {
        const { productId, quantity } = req.body;
        // Logged-in customer-এর ID
        const userId = res.locals.user.id;
        const result = await cartService.addToCart(userId, productId, quantity);
        res.send({
            success: true,
            message: "Product added to cart successfully",
            data: result,
        });
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Something went wrong";
        const statusCode = message === "Product not found" ? 404 :
            message === "Product is out of stock" ||
                message === "Not enough stock available" ? 400 : 500;
        res.status(statusCode).send({
            success: false,
            message,
        });
    }
};
const getMyCart = async (req, res) => {
    try {
        // Logged-in customer-এর ID
        const userId = res.locals.user.id;
        const cartItems = await cartService.getMyCart(userId);
        res.send({
            success: true,
            data: cartItems,
        });
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Something went wrong";
        res.status(500).send({
            success: false,
            message,
        });
    }
};
const updateCartQuantity = async (req, res) => {
    try {
        const id = req.params.id;
        const { quantity } = req.body;
        // Validate Cart ID
        if (!ObjectId.isValid(id)) {
            res.status(400).send({
                success: false,
                message: "Invalid cart ID",
            });
            return;
        }
        // Validate quantity
        if (!Number.isInteger(quantity) ||
            quantity < 1) {
            res.status(400).send({
                success: false,
                message: "Quantity must be a positive integer",
            });
            return;
        }
        const userId = res.locals.user.id;
        const result = await cartService.updateCartQuantity(userId, id, quantity);
        res.status(200).send({
            success: true,
            message: "Cart quantity updated successfully",
            data: result,
        });
    }
    catch (error) {
        const message = error instanceof Error
            ? error.message
            : "Something went wrong";
        const statusCode = message === "Cart item not found" ||
            message === "Product not found"
            ? 404
            : message === "Not enough stock available"
                ? 400
                : 500;
        res.status(statusCode).send({
            success: false,
            message,
        });
    }
};
const deleteCartItem = async (req, res) => {
    try {
        const id = req.params.id;
        const userId = res.locals.user.id;
        if (!ObjectId.isValid(id)) {
            return res.status(400).send({
                success: false,
                message: "Invalid cart ID",
            });
        }
        await cartService.deleteCartItem(id, userId);
        return res.status(200).send({
            success: true,
            message: "Cart item deleted successfully",
        });
    }
    catch (error) {
        return res.status(404).send({
            success: false,
            message: error.message || "Failed to delete cart item",
        });
    }
};
export default {
    addToCart,
    getMyCart,
    updateCartQuantity,
    deleteCartItem,
};
