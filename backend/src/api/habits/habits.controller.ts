import type { RequestHandler } from "express";
import { ZodError } from "zod";
import { HttpError } from "../../shared/utils/errors.js";
import {
  createHabit,
  getHabit,
  listHabits,
  setHabitArchived,
  updateHabit,
} from "./habits.service.js";

function userId(req: Parameters<RequestHandler>[0]): string {
  if (!req.userId) throw new HttpError(401, "Not authenticated");
  return req.userId;
}

function routeParam(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

function zodToHttp(error: unknown): never {
  if (error instanceof ZodError) {
    throw new HttpError(400, error.issues.map((issue) => issue.message).join("; "));
  }
  throw error;
}

export const listHabitsController: RequestHandler = async (req, res, next) => {
  try {
    const habits = await listHabits(userId(req), req.query.includeArchived === "true");
    res.json({ habits });
  } catch (error) {
    next(error);
  }
};

export const createHabitController: RequestHandler = async (req, res, next) => {
  try {
    res.status(201).json(await createHabit(userId(req), req.body));
  } catch (error) {
    zodToHttp(error);
  }
};

export const getHabitController: RequestHandler = async (req, res, next) => {
  try {
    res.json(await getHabit(userId(req), routeParam(req.params.id)));
  } catch (error) {
    next(error);
  }
};

export const updateHabitController: RequestHandler = async (req, res, next) => {
  try {
    res.json(await updateHabit(userId(req), routeParam(req.params.id), req.body));
  } catch (error) {
    zodToHttp(error);
  }
};

export const archiveHabitController: RequestHandler = async (req, res, next) => {
  try {
    res.json(await setHabitArchived(userId(req), routeParam(req.params.id), true));
  } catch (error) {
    next(error);
  }
};

export const unarchiveHabitController: RequestHandler = async (req, res, next) => {
  try {
    res.json(await setHabitArchived(userId(req), routeParam(req.params.id), false));
  } catch (error) {
    next(error);
  }
};
