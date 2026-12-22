import { z } from "zod";
import { validateSchedule } from "../../../shared/utils/calendar.js";

const scheduleSchema = z.array(z.number().int().min(0).max(6)).refine(validateSchedule, {
  message: "daysOfWeek must be non-empty and contain unique values from 0 to 6",
});

export const createHabitSchema = z.object({
  name: z.string().trim().min(1).max(100),
  icon: z.string().trim().min(1).max(50),
  color: z.string().trim().min(1).max(50),
  daysOfWeek: scheduleSchema,
});

export const updateHabitSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  icon: z.string().trim().min(1).max(50).optional(),
  color: z.string().trim().min(1).max(50).optional(),
  daysOfWeek: scheduleSchema.optional(),
  sortOrder: z.number().int().min(0).optional(),
}).refine((value) => Object.keys(value).length > 0, {
  message: "At least one field must be provided",
});

export type CreateHabitRequestDto = z.infer<typeof createHabitSchema>;
export type UpdateHabitRequestDto = z.infer<typeof updateHabitSchema>;
