import { Router } from "express";
import { productRouter } from "../modules/products/products.routes.ts";
import { cartRouter } from "../modules/carts/cart.route.ts";
import { orderRouter } from "../modules/order/order.route.ts";
import { paymentRouter } from "../modules/payment/payment.route.ts";
import adminRouter from "../modules/admin/admin.route.ts";

const router = Router();

router.use('/products', productRouter) //evabe aro jodi kono router thake tahole router.use korey route/api enpoint declare korte hobe,
router.use("/carts", cartRouter)
router.use("/orders", orderRouter)
router.use("/payments", paymentRouter)
router.use("/admin", adminRouter);



export default router;




