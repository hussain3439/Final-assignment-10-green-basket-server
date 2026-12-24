
import { Router } from "express"


import { verifyToken, verifyCustomer } from "../../config/middleware.ts"
import paymentController from "./payment.controller.ts"

const router = Router()

// Customer login করে Payment শুরু করতে পারবে
router.post(
  "/create-checkout-session",
  verifyToken,
  verifyCustomer,
  paymentController.createCheckoutSession
)

// Verify Stripe Payment
router.post(
  "/verify-checkout-session",
  verifyToken,
  verifyCustomer,
  paymentController.verifyCheckoutSession
)

export const paymentRouter = router
