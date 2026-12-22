import { Router } from "express";
import {
  registerController,
  loginController,
  meController,
  logoutController,
  refreshController,
  updateTimezoneController,
} from "./auth.controller.js";

const router = Router();

router.post("/register", registerController);
router.post("/login", loginController);
router.get("/me", meController);
router.patch("/me/timezone", updateTimezoneController);
router.post("/logout", logoutController);
router.post("/refresh", refreshController);

export default router;
