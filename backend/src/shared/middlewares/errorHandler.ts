import type { ErrorRequestHandler } from "express";
import { Prisma } from "../../generated/prisma/client.js";
import { apiError, HttpError } from "../utils/errors.js";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof HttpError) {
    return res.status(error.status).json(apiError(error.code, error.message));
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    return res.status(409).json(apiError("CONFLICT", "Email is already registered"));
  }

  if (error instanceof Error && ["JsonWebTokenError", "TokenExpiredError", "NotBeforeError"].includes(error.name)) {
    return res.status(401).json(apiError("UNAUTHENTICATED", "Not authenticated"));
  }

  console.error("Unhandled request error:", error);
  return res.status(500).json(apiError("INTERNAL_ERROR", "Internal server error"));
};
