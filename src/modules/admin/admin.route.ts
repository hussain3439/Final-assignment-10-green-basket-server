
import { Router } from "express";

import { getAllManagersController, updateManagerStatusController } from "./admin.controller.ts";
import { verifyAdmin, verifyToken } from "../../config/middleware.ts";

const router = Router();

router.get("/managers", verifyToken, verifyAdmin, getAllManagersController);
router.patch("/managers/:id/status", verifyToken, verifyAdmin, updateManagerStatusController);

export default router;
