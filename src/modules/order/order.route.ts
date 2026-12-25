
import { Router } from "express"
import orderController from "./order.controller.ts"
import { verifyCustomer, verifyToken, verifyManager } from "../../config/middleware.ts"

const router = Router()

// শুধু logged-in customer order তৈরি করতে পারবে
router.post(
  "/",
  verifyToken,
  verifyCustomer,
  orderController.createOrder
)

// শুধু logged-in customer তার নিজের order দেখতে পারবে
router.get(
  "/my-orders",
  verifyToken,
  verifyCustomer,
  orderController.getMyOrders
)

// শুধু logged-in customer তার নিজের order ক্যানসেল করতে পারবে
router.patch(
  "/:orderId/cancel",
  verifyToken,
  verifyCustomer,
  orderController.cancelOrder
)

// শুধু Store Manager তার দোকানের order গুলো দেখতে পারবে
router.get(
  "/store-orders",
  verifyToken,
  verifyManager,
  orderController.getStoreOrders
)

// শুধু Store Manager order status update করতে পারবে
router.patch(
  "/:orderId/status",
  verifyToken,
  verifyManager,
  orderController.updateOrderStatus
)

export const orderRouter = router
