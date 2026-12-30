import { Router } from "express";

import {
  getCustomerStatsController,
  getCustomerRecentOrdersController,
} from "./customer.controller.ts";

import {
  verifyToken,
  verifyCustomer,
} from "../../config/middleware.ts";

const router = Router();

// Customer Dashboard Statistics
router.get(
  "/stats",
  verifyToken,
  verifyCustomer,
  getCustomerStatsController
);

// Customer Recent Orders
router.get(
  "/recent-orders",
  verifyToken,
  verifyCustomer,
  getCustomerRecentOrdersController
);

export default router;