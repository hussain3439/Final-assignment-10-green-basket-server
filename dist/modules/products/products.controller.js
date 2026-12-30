import { ObjectId } from "mongodb";
import productsService from "./products.service.js";
const getAllProducts = async (req, res) => {
    const query = {};
    if (req.query) {
        // Search by Product Name
        if (req.query.productName) {
            query.productName = req.query.productName;
        }
        if (req.query.category) {
            query.category = req.query.category;
        }
        if (req.query.storeName) {
            query.storeName = req.query.storeName;
        }
        if (req.query.search && typeof req.query.search === "string") {
            const search = req.query.search;
            query.$or = [
                { productName: { $regex: search, $options: "i" } },
                { category: { $regex: search, $options: "i" } },
                { storeName: { $regex: search, $options: "i" } },
            ];
        }
    }
    // Price Range
    if (req.query.minPrice || req.query.maxPrice) {
        query.price = {};
        if (req.query.minPrice) {
            query.price.$gte = Number(req.query.minPrice);
        }
        if (req.query.maxPrice) {
            query.price.$lte = Number(req.query.maxPrice);
        }
    }
    // Sorting
    const sort = req.query.sort;
    let sortOptions = { createdAt: -1 };
    if (sort === "price-low") {
        sortOptions = { price: 1 };
    }
    if (sort === "price-high") {
        sortOptions = { price: -1 };
    }
    if (sort === "newest") {
        sortOptions = { createdAt: -1 };
    }
    // Pagination
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = 6;
    const result = await productsService.loadAllProducts(query, sortOptions, page, limit);
    res.send({
        success: true,
        data: result.products,
        pagination: {
            currentPage: page,
            limit,
            totalProducts: result.totalProducts,
            totalPages: Math.ceil(result.totalProducts / limit),
        },
    });
};
const getSingleProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const productId = Array.isArray(id) ? id[0] : id;
        const product = await productsService.loadSingleProduct(productId);
        res.send({
            success: true,
            data: product,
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
const createProduct = async (req, res) => {
    try {
        const { storeName, productName, description, productImage, category, price, unit, discountedPrice, stockQuantity, } = req.body;
        // Validate required fields
        if (!productName ||
            !description ||
            !category ||
            price === undefined ||
            price === null ||
            !unit ||
            stockQuantity === undefined) {
            res.status(400).send({
                success: false,
                message: "Please fill all required fields",
            });
            return;
        }
        // Validate price is positive
        if (price <= 0) {
            res.status(400).send({
                success: false,
                message: "Price must be greater than 0",
            });
            return;
        }
        // Validate stock quantity is not negative
        if (stockQuantity < 0) {
            res.status(400).send({
                success: false,
                message: "Stock quantity cannot be negative",
            });
            return;
        }
        // Get manager ID from auth middleware (set by verifyToken)
        const storeManagerId = res.locals.user.id;
        const result = await productsService.createProduct({
            storeManagerId,
            storeName,
            productName,
            description,
            productImage,
            category,
            price,
            unit,
            discountedPrice,
            stockQuantity,
        });
        res.send({
            success: true,
            message: "Product added successfully",
            data: result,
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
// get all products belonging to the authenticated manager's store
const getMyProducts = async (req, res) => {
    try {
        // Get manager ID from authenticated session (NEVER trust frontend)
        const storeManagerId = res.locals.user.id;
        const products = await productsService.getMyProducts(storeManagerId);
        res.send({
            success: true,
            data: products,
            total: products.length,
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
// common error response for both APIs
const sendError = (res, error) => {
    const message = error instanceof Error ? error.message : "Something went wrong";
    const status = message.startsWith("Product not found") ? 400 : 500;
    res.status(status).send({ success: false, message });
};
const updateProduct = async (req, res) => {
    try {
        const id = req.params.id;
        if (!ObjectId.isValid(id)) {
            return res.status(400).send({ success: false, message: "Invalid product ID" });
        }
        // take only the allowed fields
        const { storeName, productName, description, productImage, category, price, unit, discountedPrice, stockQuantity } = req.body;
        if (price !== undefined && !(Number(price) > 0)) {
            return res.status(400).send({ success: false, message: "Price must be a valid number greater than 0" });
        }
        if (stockQuantity !== undefined && !(Number(stockQuantity) >= 0)) {
            return res.status(400).send({ success: false, message: "Stock quantity must be a valid number and cannot be negative" });
        }
        // JSON stringify + parse removes the undefined fields
        const updateData = JSON.parse(JSON.stringify({
            storeName, productName, description, productImage, category, unit, discountedPrice,
            price: price === undefined ? undefined : Number(price),
            stockQuantity: stockQuantity === undefined ? undefined : Number(stockQuantity),
        }));
        const data = await productsService.updateProduct(id, res.locals.user.id, updateData);
        res.send({ success: true, message: "Product updated successfully", data });
    }
    catch (error) {
        sendError(res, error);
    }
};
const deleteProduct = async (req, res) => {
    try {
        const id = req.params.id;
        const result = await productsService.deleteProduct(id, res.locals.user.id);
        res.send({ success: true, message: result.message });
    }
    catch (error) {
        sendError(res, error);
    }
};
const getFeaturedProducts = async (req, res) => {
    const products = await productsService.loadFeaturedProducts();
    res.send({ data: products });
};
const getDiscountedProducts = async (req, res) => {
    const products = await productsService.loadDiscountedProducts();
    res.send({ data: products });
};
export default {
    getAllProducts,
    getSingleProduct,
    createProduct,
    getMyProducts,
    updateProduct,
    deleteProduct,
    getFeaturedProducts,
    getDiscountedProducts,
};
