import { Router } from "express"
import cartController from "./cart.controller.ts"
import { verifyCustomer, verifyToken } from "../../config/middleware.ts"


const router = Router()

router.post("/", verifyToken, verifyCustomer, cartController.addToCart)
router.get("/", verifyToken, verifyCustomer, cartController.getMyCart)
router.patch(
  "/:id",
  verifyToken,
  verifyCustomer,
  cartController.updateCartQuantity
)
router.delete(
  "/:id",
  verifyToken,
  verifyCustomer,
  cartController.deleteCartItem
)
export const cartRouter = router