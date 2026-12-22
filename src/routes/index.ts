import { Router } from "express";
import { productRouter } from "../modules/products/products.routes.ts";


const router = Router();

router.use('/products', productRouter) //evabe aro jodi kono router thake tahole router.use korey route/api enpoint declare korte hobe,




export default router;