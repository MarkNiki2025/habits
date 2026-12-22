import { Router } from "express";
import { requireAuth } from "../../shared/middlewares/requireAuth.js";
import {
  createCheckInController,
  deleteCheckInController,
  listCheckInsController,
  listAllCheckInsController,
} from "./checkins.controller.js";

const router = Router();

router.use(requireAuth);

router.get("/check-ins", listAllCheckInsController);
router.post("/:habitId/check-ins", createCheckInController);
router.delete("/:habitId/check-ins/:date", deleteCheckInController);
router.get("/:habitId/check-ins", listCheckInsController);

export default router;