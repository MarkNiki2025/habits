import { db } from "../../shared/config/db.js";

export function findOwnedHabit(habitId: string, userId: string) {
  return db.habit.findFirst({ where: { id: habitId, userId } });
}

export function findUserOrThrow(userId: string) {
  return db.user.findUniqueOrThrow({ where: { id: userId } });
}

export function findScheduleVersions(habitId: string) {
  return db.habitScheduleVersion.findMany({
    where: { habitId },
    orderBy: { effectiveFrom: "asc" },
  });
}

export function findCheckInsUntil(habitId: string, userId: string, until: Date) {
  return db.checkIn.findMany({
    where: { habitId, userId, date: { lte: until } },
  });
}

export function findActiveHabitsWithHistory(userId: string, until: Date) {
  return db.habit.findMany({
    where: { userId, archived: false },
    include: {
      scheduleVersions: { orderBy: { effectiveFrom: "asc" } },
      checkIns: { where: { date: { lte: until } } },
    },
    orderBy: { createdAt: "asc" },
  });
}
