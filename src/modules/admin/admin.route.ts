
import { Router } from "express";

import {
  getAllManagersController,
  updateManagerStatusController,
  getStatsController,
  getAllTransactionsController,
} from "./admin.controller.ts";

import {
  verifyAdmin,
  verifyToken,
} from "../../config/middleware.ts";

const router = Router();

// Manage Managers
router.get(
  "/managers",
  verifyToken,
  verifyAdmin,
  getAllManagersController
);

router.patch(
  "/managers/:id/status",
  verifyToken,
  verifyAdmin,
  updateManagerStatusController
);

// Admin Dashboard Statistics
router.get(
  "/stats",
  verifyToken,
  verifyAdmin,
  getStatsController
);

// Admin Transactions
router.get(
  "/transactions",
  verifyToken,
  verifyAdmin,
  getAllTransactionsController
);

export default router;
