
import { Router } from "express"
import orderController from "./order.controller.ts"
import { verifyCustomer, verifyToken } from "../../config/middleware.ts"

const router = Router()

// শুধু logged-in customer order তৈরি করতে পারবে
router.post(
  "/",
  verifyToken,
  verifyCustomer,
  orderController.createOrder
)

export const orderRouter = router
