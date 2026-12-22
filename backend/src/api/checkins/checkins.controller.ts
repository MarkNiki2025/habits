import type { RequestHandler } from "express";
import { ZodError } from "zod";

import { HttpError } from "../../shared/utils/errors.js";
import {
  createCheckIn,
  deleteCheckIn,
  listCheckIns,
  listAllCheckIns,
} from "./checkins.service.js";

function userId(req: Parameters<RequestHandler>[0]): string {
  if (!req.userId) throw new HttpError(401, "Not authenticated");
  return req.userId;
}

function routeParam(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

export const createCheckInController: RequestHandler = async (req, res, next) => {
  try {
    res.status(201).json(
      await createCheckIn(
        userId(req),
        routeParam(req.params.habitId),
        req.body,
      ),
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return next(
        new HttpError(
          400,
          error.issues.map((issue) => issue.message).join("; "),
        ),
      );
    }

    next(error);
  }
};

export const deleteCheckInController: RequestHandler = async (req, res, next) => {
  try {
    res.status(204).send(
      await deleteCheckIn(
        userId(req),
        routeParam(req.params.habitId),
        routeParam(req.params.date),
      ),
    );
  } catch (error) {
    next(error);
  }
};

export const listCheckInsController: RequestHandler = async (req, res, next) => {
  try {
    const from = typeof req.query.from === "string" ? req.query.from : undefined;
    const to = typeof req.query.to === "string" ? req.query.to : undefined;

    res.json(
      await listCheckIns(
        userId(req),
        routeParam(req.params.habitId),
        from,
        to,
      ),
    );
  } catch (error) {
    next(error);
  }
};

// Отримання check-ins усіх звичок користувача
export const listAllCheckInsController: RequestHandler = async (req, res, next) => {
  try {
    const from = typeof req.query.from === "string" ? req.query.from : undefined;
    const to = typeof req.query.to === "string" ? req.query.to : undefined;

    res.json(await listAllCheckIns(userId(req), from, to));
  } catch (error) {
    next(error);
  }
};
