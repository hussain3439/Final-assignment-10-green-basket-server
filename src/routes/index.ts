
import { Router } from "express";

import { productRouter } from "../modules/products/products.routes.ts";
import { cartRouter } from "../modules/carts/cart.route.ts";
import { orderRouter } from "../modules/order/order.route.ts";
import { paymentRouter } from "../modules/payment/payment.route.ts";

import adminRouter from "../modules/admin/admin.route.ts";
import managerRouter from "../modules/manager/manager.route.ts";

const router = Router();

router.use("/products", productRouter);
router.use("/carts", cartRouter);
router.use("/orders", orderRouter);
router.use("/payments", paymentRouter);
router.use("/admin", adminRouter);
router.use("/manager", managerRouter);

export default router;
