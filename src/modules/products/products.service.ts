import type { Filter, Sort } from "mongodb";
import { ObjectId } from "mongodb";
import { productCollectin, type IProduct } from "./products.model.ts";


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

export default {
  loadAllProducts,
  loadSingleProduct,
  loadFeaturedProducts,
  loadDiscountedProducts,
};
