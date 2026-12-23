import { Router } from "express";
import { requireAuth } from "../../shared/middlewares/requireAuth.js";
import { allHabitsStatsController, habitStatsController } from "./stats.controller.js";

const router = Router();

router.use(requireAuth);
router.get("/stats", allHabitsStatsController);
router.get("/:habitId/stats", habitStatsController);

export default router;
