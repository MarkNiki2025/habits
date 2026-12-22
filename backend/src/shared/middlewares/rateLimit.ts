import { rateLimit } from "express-rate-limit";
import { apiError } from "../utils/errors.js";

export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json(apiError(
      "TOO_MANY_REQUESTS",
      "Too many authentication attempts. Try again later.",
    ));
  },
});
