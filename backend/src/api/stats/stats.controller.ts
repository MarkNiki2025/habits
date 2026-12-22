import type { RequestHandler } from "express";
import { HttpError } from "../../shared/utils/errors.js";
import { habitStats } from "./stats.service.js";

function routeParam(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

export const habitStatsController: RequestHandler = async (req, res, next) => {
  try {
    if (!req.userId) throw new HttpError(401, "Not authenticated");
    const days = Number(req.query.days ?? 7);
    res.json(await habitStats(req.userId, routeParam(req.params.habitId), days));
  } catch (error) {
    next(error);
  }
};
