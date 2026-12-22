import { Router } from "express";
import { requireAuth } from "../../shared/middlewares/requireAuth.js";
import checkinsRouter from "../checkins/checkins.routes.js";

import {
  archiveHabitController,
  createHabitController,
  getHabitController,
  listHabitsController,
  unarchiveHabitController,
  updateHabitController,
} from "./habits.controller.js";

const router = Router();

router.use(requireAuth);
router.use("/", checkinsRouter);

router.get("/", listHabitsController);
router.post("/", createHabitController);
router.get("/:id", getHabitController);
router.patch("/:id", updateHabitController);
router.post("/:id/archive", archiveHabitController);
router.post("/:id/unarchive", unarchiveHabitController);

export default router;