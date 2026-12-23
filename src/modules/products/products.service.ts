import type { Filter, Sort } from "mongodb";
import { ObjectId } from "mongodb";
import { productCollectin, type IProduct, type ProductUnit } from "./products.model.ts";


const loadAllProducts = async (
  query: Filter<IProduct> = {},
  sortOptions: Sort = { createdAt: -1 },
  page: number = 1,
  limit: number = 6
) => {
  const skip = (page - 1) * limit

  const products = await productCollectin
    .find(query)
    .sort(sortOptions)
    .skip(skip)
    .limit(limit)
    .toArray()

  const totalProducts = await productCollectin.countDocuments(query)

  return {
    products,
    totalProducts,
  }
}


// single product by id
const loadSingleProduct = async (id: string): Promise<IProduct | null> => {
  const query = {_id: new ObjectId(id)}
  const product = await productCollectin.findOne(query);
  return product;
};

// featured products for home page
const loadFeaturedProducts = async (): Promise<IProduct[]> => {
  const products = await productCollectin
    .find()
    .sort({ createdAt: -1 })
    .limit(4)
    .toArray();

  return products;
};

// special products for home page
const loadDiscountedProducts = async (): Promise<IProduct[]> => {
  const products = await productCollectin
    .find()
    .sort({ createdAt: -1 })
    .toArray();

  const discountedProducts = products
    .filter(
      (product) =>
        product.discountedPrice != null &&
        product.discountedPrice > 0 &&
        product.discountedPrice < product.price,
    )
    .slice(0, 4);

  return discountedProducts;
};

// create new product (manager only)
const createProduct = async (productData: {
  storeManagerId: string;
  storeName: string;
  productName: string;
  description: string;
  productImage: string;
  category: string;
  price: number;
  unit: ProductUnit;
  discountedPrice?: number | null;
  stockQuantity: number;
}) => {
  const now = new Date();
  const newProduct: IProduct = {
    ...productData,
    createdAt: now,
    updatedAt: now,
  };

  const result = await productCollectin.insertOne(newProduct);
  return {
    ...newProduct,
    _id: result.insertedId,
  };
};

// get all products belonging to the authenticated manager's store
const getMyProducts = async (storeManagerId: string) => {
  const products = await productCollectin
    .find({ storeManagerId })
    .sort({ createdAt: -1 })
    .toArray();

  return products;
};

// update an existing product (only if it belongs to the manager's store)
const updateProduct = async (
  productId: string,
  storeManagerId: string,
  updateData: {
    storeName?: string;
    productName?: string;
    description?: string;
    productImage?: string;
    category?: string;
    price?: number;
    unit?: ProductUnit;
    discountedPrice?: number | null;
    stockQuantity?: number;
  }
) => {
  // Validate product ID
  if (!ObjectId.isValid(productId)) {
    throw new Error("Invalid product ID");
  }

  // Find the product and verify it belongs to this manager's store
  const product = await productCollectin.findOne({
    _id: new ObjectId(productId),
    storeManagerId,
  });

  if (!product) {
    throw new Error("Product not found or you do not have permission to update it");
  }

  const now = new Date();
  const updatedProduct = {
    ...updateData,
    updatedAt: now,
  };

  await productCollectin.updateOne(
    { _id: new ObjectId(productId) },
    { $set: updatedProduct }
  );

  return {
    ...product,
    ...updatedProduct,
    _id: product._id,
  };
};

// delete a product (only if it belongs to the manager's store)
const deleteProduct = async (productId: string, storeManagerId: string) => {
  // Validate product ID
  if (!ObjectId.isValid(productId)) {
    throw new Error("Invalid product ID");
  }

  // Find the product and verify it belongs to this manager's store
  const product = await productCollectin.findOne({
    _id: new ObjectId(productId),
    storeManagerId,
  });

  if (!product) {
    throw new Error("Product not found or you do not have permission to delete it");
  }

  await productCollectin.deleteOne({
    _id: new ObjectId(productId),
  });

  return {
    success: true,
    message: "Product deleted successfully",
  };
};

export default {
  loadAllProducts,
  loadSingleProduct,
  loadFeaturedProducts,
  loadDiscountedProducts,
  createProduct,
  getMyProducts,
  updateProduct,
  deleteProduct,
};
