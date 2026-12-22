import type { RequestHandler } from "express";
import { verifyAccess } from "../../api/auth/utils/jwt.js";
import { HttpError } from "../utils/errors.js";

declare global {
  namespace Express {
    interface Request { userId?: string }
  }
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const token = req.cookies?.accessToken;
  if (!token) return next(new HttpError(401, "Not authenticated"));

  try {
    req.userId = verifyAccess(token).userId;
    return next();
  } catch (error) {
    return next(error);
  }
};
