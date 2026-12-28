
import { Router } from "express";

import { getManagerStatsController } from "./manager.controller.ts";
import {
  verifyToken,
  verifyManager,
} from "../../config/middleware.ts";

const router = Router();

// Manager Dashboard Statistics
router.get(
  "/stats",
  verifyToken,
  verifyManager,
  getManagerStatsController
);

export default router;
