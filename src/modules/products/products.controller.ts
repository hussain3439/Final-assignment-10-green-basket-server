import type { Request, Response } from "express";
import { ObjectId } from "mongodb";
import productsService from "./products.service.ts";
import type { IProduct, ProductUnit } from "./products.model.ts";
import type { Filter, Sort } from "mongodb";

const getAllProducts = async (req: Request, res: Response) => {
  const query: Filter<IProduct> = {};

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
  const sort = req.query.sort as string;

  let sortOptions: Sort = { createdAt: -1 };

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

  const result = await productsService.loadAllProducts(
    query,
    sortOptions,
    page,
    limit,
  );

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

const getSingleProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const productId = Array.isArray(id) ? id[0] : id;


    const product = await productsService.loadSingleProduct(productId);

    res.send({
      success: true,
      data: product,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Something went wrong";
    res.status(500).send({
      success: false,
      message,
    });
  }
};

const createProduct = async (req: Request, res: Response) => {
  try {
    const {
      storeName,
      productName,
      description,
      productImage,
      category,
      price,
      unit,
      discountedPrice,
      stockQuantity,
    } = req.body;

    // Validate required fields
    if (
      !productName ||
      !description ||
      !category ||
      price === undefined ||
      price === null ||
      !unit ||
      stockQuantity === undefined
    ) {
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
  } catch (error) {
    const message = error instanceof Error ? error.message : "Something went wrong";
    res.status(500).send({
      success: false,
      message,
    });
  }
};

// get all products belonging to the authenticated manager's store
const getMyProducts = async (req: Request, res: Response) => {
  try {
    // Get manager ID from authenticated session (NEVER trust frontend)
    const storeManagerId = res.locals.user.id;

    const products = await productsService.getMyProducts(storeManagerId);

    res.send({
      success: true,
      data: products,
      total: products.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Something went wrong";
    res.status(500).send({
      success: false,
      message,
    });
  }
};

// update an existing product (only if it belongs to the manager's store)
const updateProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const productId = Array.isArray(id) ? id[0] : id;

    // Validate product ID
    if (!productId || !ObjectId.isValid(productId)) {
      res.status(400).send({
        success: false,
        message: "Invalid product ID",
      });
      return;
    }

    // Get manager ID from authenticated session (NEVER trust frontend)
    const storeManagerId = res.locals.user.id;

    const {
      storeName,
      productName,
      description,
      productImage,
      category,
      price,
      unit,
      discountedPrice,
      stockQuantity,
    } = req.body;

    // Validate submitted data
    if (price !== undefined && price !== null) {
      const parsedPrice = Number(price);
      if (isNaN(parsedPrice) || parsedPrice <= 0) {
        res.status(400).send({
          success: false,
          message: "Price must be a valid number greater than 0",
        });
        return;
      }
    }

    if (stockQuantity !== undefined && stockQuantity !== null) {
      const parsedStock = Number(stockQuantity);
      if (isNaN(parsedStock) || parsedStock < 0) {
        res.status(400).send({
          success: false,
          message: "Stock quantity must be a valid number and cannot be negative",
        });
        return;
      }
    }

    const updateData: {
      storeName?: string;
      productName?: string;
      description?: string;
      productImage?: string;
      category?: string;
      price?: number;
      unit?: ProductUnit;
      discountedPrice?: number | null;
      stockQuantity?: number;
    } = {};

    if (storeName !== undefined) updateData.storeName = storeName;
    if (productName !== undefined) updateData.productName = productName;
    if (description !== undefined) updateData.description = description;
    if (productImage !== undefined) updateData.productImage = productImage;
    if (category !== undefined) updateData.category = category;
    if (price !== undefined) updateData.price = Number(price);
    if (unit !== undefined) updateData.unit = unit;
    if (discountedPrice !== undefined) updateData.discountedPrice = discountedPrice;
    if (stockQuantity !== undefined) updateData.stockQuantity = Number(stockQuantity);

    const result = await productsService.updateProduct(
      productId,
      storeManagerId,
      updateData
    );

    res.send({
      success: true,
      message: "Product updated successfully",
      data: result,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Something went wrong";

    const statusCode =
      message === "Product not found or you do not have permission to update it" ||
      message === "Invalid product ID"
        ? 400
        : 500;

    res.status(statusCode).send({
      success: false,
      message,
    });
  }
};

// delete a product (only if it belongs to the manager's store)
const deleteProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const productId = Array.isArray(id) ? id[0] : id;

    // Validate product ID
    if (!productId || !ObjectId.isValid(productId)) {
      res.status(400).send({
        success: false,
        message: "Invalid product ID",
      });
      return;
    }

    // Get manager ID from authenticated session (NEVER trust frontend)
    const storeManagerId = res.locals.user.id;

    const result = await productsService.deleteProduct(
      productId,
      storeManagerId
    );

    res.send({
      success: true,
      message: result.message || "Product deleted successfully",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Something went wrong";

    const statusCode =
      message === "Product not found or you do not have permission to delete it" ||
      message === "Invalid product ID"
        ? 400
        : 500;

    res.status(statusCode).send({
      success: false,
      message,
    });
  }
};

const getFeaturedProducts = async (req: Request, res: Response) => {
  const products = await productsService.loadFeaturedProducts();

  res.send({ data: products });
};

const getDiscountedProducts = async (req: Request, res: Response) => {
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
