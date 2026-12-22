import { db } from "../../shared/config/db.js";
import { HttpError } from "../../shared/utils/errors.js";
import { addCalendarDays, parseCalendarDate, todayInTimezone } from "../../shared/utils/calendar.js";
import { createHabitSchema, updateHabitSchema } from "./dto/request.dto.js";

async function ownedHabit(userId: string, habitId: string) {
  const habit = await db.habit.findFirst({
    where: { id: habitId, userId },
    include: { scheduleVersions: { orderBy: { effectiveFrom: "desc" } } },
  });
  if (!habit) throw new HttpError(404, "Habit not found");
  return habit;
}

export async function listHabits(userId: string, includeArchived: boolean) {
  return db.habit.findMany({
    where: { userId, ...(includeArchived ? {} : { archived: false }) },
    include: { scheduleVersions: { where: { effectiveTo: null } } },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
}

export async function createHabit(userId: string, input: unknown) {
  const data = createHabitSchema.parse(input);
  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  const today = todayInTimezone(user.timezone);
  const effectiveFrom = parseCalendarDate(today);
  if (!effectiveFrom) throw new HttpError(500, "Unable to determine current calendar date");

  return db.$transaction(async (tx) => {
    const habit = await tx.habit.create({
      data: {
        userId,
        name: data.name,
        icon: data.icon,
        color: data.color,
      },
    });
    await tx.habitScheduleVersion.create({
      data: { habitId: habit.id, daysOfWeek: data.daysOfWeek, effectiveFrom },
    });
    return tx.habit.findUnique({
      where: { id: habit.id },
      include: { scheduleVersions: { where: { effectiveTo: null } } },
    });
  });
}

export async function getHabit(userId: string, habitId: string) {
  return ownedHabit(userId, habitId);
}

export async function updateHabit(userId: string, habitId: string, input: unknown) {
  const data = updateHabitSchema.parse(input);
  const habit = await ownedHabit(userId, habitId);
  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  const today = todayInTimezone(user.timezone);
  const todayDate = parseCalendarDate(today);
  if (!todayDate) throw new HttpError(500, "Unable to determine current calendar date");

  return db.$transaction(async (tx) => {
    await tx.habit.update({
      where: { id: habit.id },
      data: {
        name: data.name,
        icon: data.icon,
        color: data.color,
        sortOrder: data.sortOrder,
      },
    });

    if (data.daysOfWeek) {
      const current = await tx.habitScheduleVersion.findFirst({
        where: { habitId: habit.id, effectiveTo: null },
      });
      if (!current) throw new HttpError(409, "Current schedule version not found");
      const sameSchedule =
        current.daysOfWeek.length === data.daysOfWeek.length &&
        [...current.daysOfWeek].sort().join(",") === [...data.daysOfWeek].sort().join(",");
      if (!sameSchedule) {
        const yesterday = parseCalendarDate(addCalendarDays(today, -1));
        if (!yesterday) throw new HttpError(500, "Unable to determine schedule date");
        await tx.habitScheduleVersion.update({
          where: { id: current.id },
          data: { effectiveTo: yesterday },
        });
        await tx.habitScheduleVersion.create({
          data: { habitId: habit.id, daysOfWeek: data.daysOfWeek, effectiveFrom: todayDate },
        });
      }
    }

    return tx.habit.findUnique({
      where: { id: habit.id },
      include: { scheduleVersions: { orderBy: { effectiveFrom: "desc" } } },
    });
  });
}

export async function setHabitArchived(userId: string, habitId: string, archived: boolean) {
  await ownedHabit(userId, habitId);
  return db.habit.update({ where: { id: habitId }, data: { archived } });
}
