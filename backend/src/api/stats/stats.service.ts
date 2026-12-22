import { db } from "../../shared/config/db.js";
import { HttpError } from "../../shared/errors.js";
import {
  addCalendarDays,
  calendarDateString,
  parseCalendarDate,
  todayInTimezone,
  weekdayForCalendarDate,
} from "../../shared/utils/calendar.js";
import { calculateCompletionRate, calculateCurrentStreak, calculateLongestStreak } from "./streak.js";

async function scheduledDates(habitId: string, from: string, to: string): Promise<string[]> {
  const versions = await db.habitScheduleVersion.findMany({
    where: { habitId },
    orderBy: { effectiveFrom: "asc" },
  });
  const dates: string[] = [];
  for (let date = from; compareDates(date, to) <= 0; date = addCalendarDays(date, 1)) {
    const parsed = parseCalendarDate(date);
    if (!parsed) continue;
    const version = [...versions].reverse().find((candidate) => {
      const effectiveFrom = calendarDateString(candidate.effectiveFrom);
      const effectiveTo = candidate.effectiveTo ? calendarDateString(candidate.effectiveTo) : null;
      return effectiveFrom <= date && (!effectiveTo || effectiveTo >= date);
    });
    if (version?.daysOfWeek.includes(weekdayForCalendarDate(date))) dates.push(date);
  }
  return dates;
}

function compareDates(a: string, b: string): number {
  return a.localeCompare(b);
}

export async function habitStats(userId: string, habitId: string, days: number) {
  if (![7, 30].includes(days)) throw new HttpError(400, "days must be 7 or 30");
  const habit = await db.habit.findFirst({ where: { id: habitId, userId } });
  if (!habit) throw new HttpError(404, "Habit not found");
  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  const today = todayInTimezone(user.timezone);
  const periodFrom = addCalendarDays(today, -(days - 1));
  const effectiveScheduledDates = await scheduledDates(habitId, periodFrom, today);
  const checkIns = await db.checkIn.findMany({
    where: {
      habitId,
      userId,
      date: { gte: parseCalendarDate(periodFrom)!, lte: parseCalendarDate(today)! },
    },
  });
  const completedDates = checkIns.map((checkIn) => calendarDateString(checkIn.date));
  const todayCompleted = completedDates.includes(today);

  return {
    period: { from: periodFrom, to: today, days },
    currentStreak: calculateCurrentStreak({
      scheduledDates: effectiveScheduledDates,
      completedDates,
      today,
      todayCompleted,
    }),
    longestStreak: calculateLongestStreak(effectiveScheduledDates, completedDates),
    completionRate: calculateCompletionRate(effectiveScheduledDates, completedDates),
  };
}
