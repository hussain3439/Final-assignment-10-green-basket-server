import { ObjectId } from "mongodb";
import { cartCollection } from "./cart.model.js";
import { productCollectin } from "../products/products.model.js";
const addToCart = async (userId, productId, quantity) => {
    // Step 1: Product খুঁজে বের করা
    const product = await productCollectin.findOne({
        _id: new ObjectId(productId),
    });
    if (!product) {
        throw new Error("Product not found");
    }
    // Step 2: Product-এর Stock যাচাই করা
    if (product.stockQuantity <= 0) {
        throw new Error("Product is out of stock");
    }
    // Step 3: Product-এর Price নির্ধারণ করা
    let price = product.price;
    if (product.discountedPrice &&
        product.discountedPrice > 0 &&
        product.discountedPrice < product.price) {
        price = product.discountedPrice;
    }
    // Step 4: User ID এবং Product ID ObjectId করা
    const customerId = new ObjectId(userId);
    const productObjectId = new ObjectId(productId);
    // Step 5: Customer-এর Cart-এ Product আগে আছে কিনা খোঁজা
    const existingCart = await cartCollection.findOne({
        userId: customerId,
        productId: productObjectId,
    });
    // Step 6: আগের Quantity বের করা
    let totalQuantity = quantity;
    if (existingCart) {
        totalQuantity = existingCart.quantity + quantity;
    }
    // Step 7: Stock-এর সঙ্গে Quantity যাচাই করা
    if (totalQuantity > product.stockQuantity) {
        throw new Error("Not enough stock available");
    }
    const now = new Date();
    // Step 8: Product আগে থেকে Cart-এ থাকলে Update করা
    if (existingCart) {
        await cartCollection.updateOne({ _id: existingCart._id }, {
            $set: {
                quantity: totalQuantity,
                updatedAt: now,
            },
        });
        return {
            ...existingCart,
            quantity: totalQuantity,
            updatedAt: now,
        };
    }
    // Step 9: Product আগে না থাকলে নতুন Cart তৈরি করা
    const newCart = {
        userId: customerId,
        productId: productObjectId,
        productName: product.productName,
        productImage: product.productImage,
        storeName: product.storeName,
        price: price,
        quantity: quantity,
        createdAt: now,
        updatedAt: now,
    };
    // Step 10: Database-এ Cart Save করা
    const result = await cartCollection.insertOne(newCart);
    return {
        ...newCart,
        _id: result.insertedId,
    };
};
// Get all cart items for a user
const getMyCart = async (userId) => {
    const carts = await cartCollection.find({ userId: new ObjectId(userId) }).toArray();
    // মোট Product quantity
    const totalQuantity = carts.reduce((total, item) => total + item.quantity, 0);
    // মোট Cart price
    const totalPrice = carts.reduce((total, item) => total + item.price * item.quantity, 0);
    return {
        carts,
        totalQuantity,
        totalPrice,
    };
};
const updateCartQuantity = async (userId, cartId, quantity) => {
    const customerId = new ObjectId(userId);
    const cartObjectId = new ObjectId(cartId);
    // 1. Customer-এর Cart item খুঁজে বের করা
    const cart = await cartCollection.findOne({
        _id: cartObjectId,
        userId: customerId,
    });
    if (!cart) {
        throw new Error("Cart item not found");
    }
    // 2. Product খুঁজে বের করা
    const product = await productCollectin.findOne({
        _id: cart.productId,
    });
    if (!product) {
        throw new Error("Product not found");
    }
    // 3. Stock validation
    if (quantity > product.stockQuantity) {
        throw new Error("Not enough stock available");
    }
    // 4. Quantity update
    await cartCollection.updateOne({
        _id: cartObjectId,
        userId: customerId,
    }, {
        $set: {
            quantity,
            updatedAt: new Date(),
        },
    });
    // 5. Updated Cart item ফেরত দেওয়া
    const updatedCart = await cartCollection.findOne({
        _id: cartObjectId,
        userId: customerId,
    });
    return updatedCart;
};
const deleteCartItem = async (cartId, userId) => {
    const result = await cartCollection.deleteOne({
        _id: new ObjectId(cartId),
        userId: new ObjectId(userId),
    });
    if (result.deletedCount === 0) {
        throw new Error("Cart item not found");
    }
    return result;
};
export default {
    addToCart,
    getMyCart,
    updateCartQuantity,
    deleteCartItem,
};
