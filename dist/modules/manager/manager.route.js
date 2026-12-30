import { Router } from "express";
import { getManagerStatsController } from "./manager.controller.js";
import { verifyToken, verifyManager, } from "../../config/middleware.js";
const router = Router();
// Manager Dashboard Statistics
router.get("/stats", verifyToken, verifyManager, getManagerStatsController);
export default router;
