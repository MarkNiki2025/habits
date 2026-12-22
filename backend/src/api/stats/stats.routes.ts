import { Router } from "express";
import { requireAuth } from "../../shared/middlewares/requireAuth.js";
import { habitStatsController } from "./stats.controller.js";

const router = Router();

router.use(requireAuth);
router.get("/:habitId/stats", habitStatsController);

export default router;
