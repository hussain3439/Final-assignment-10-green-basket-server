import type { Request, Response } from "express";
import { ObjectId } from "mongodb";
import productsService from "./products.service.ts";
import type { IProduct } from "./products.model.ts";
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
  getFeaturedProducts,
  getDiscountedProducts,
};
