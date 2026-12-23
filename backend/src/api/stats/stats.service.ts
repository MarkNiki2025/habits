import { HttpError } from "../../shared/utils/errors.js";
import {
  addCalendarDays,
  calendarDateString,
  parseCalendarDate,
  todayInTimezone,
} from "../../shared/utils/calendar.js";
import {
  findCheckInsUntil,
  findOwnedHabit,
  findScheduleVersions,
  findUserOrThrow,
} from "./stats.repository.js";
import {
  calculateCompletionRate,
  calculateCurrentStreak,
  calculateLongestStreak,
  scheduledDatesForRange,
} from "./streak.js";

async function scheduledDatesSinceStart(habitId: string, to: string): Promise<string[]> {
  const versions = await findScheduleVersions(habitId);
  if (versions.length === 0) return [];
  return scheduledDatesForRange(
    versions.map((version) => ({
      effectiveFrom: calendarDateString(version.effectiveFrom),
      effectiveTo: version.effectiveTo ? calendarDateString(version.effectiveTo) : null,
      daysOfWeek: version.daysOfWeek,
    })),
    calendarDateString(versions[0].effectiveFrom),
    to,
  );
}

export async function habitStats(userId: string, habitId: string, days: number) {
  if (![7, 30].includes(days)) throw new HttpError(400, "days must be 7 or 30");
  const habit = await findOwnedHabit(habitId, userId);
  if (!habit) throw new HttpError(404, "Habit not found");
  const user = await findUserOrThrow(userId);
  const today = todayInTimezone(user.timezone);
  const todayDate = parseCalendarDate(today);
  if (!todayDate) throw new HttpError(500, "Unable to determine current calendar date");

  const periodFrom = addCalendarDays(today, -(days - 1));
  const scheduledDates = await scheduledDatesSinceStart(habitId, today);
  const checkIns = await findCheckInsUntil(habitId, userId, todayDate);
  const completedDates = checkIns.map((checkIn) => calendarDateString(checkIn.date));
  const todayCompleted = completedDates.includes(today);

  // Streaks use the full history; the period limits only the completion rate.
  const periodScheduledDates = scheduledDates.filter((date) => date >= periodFrom);
  const periodCompletedDates = completedDates.filter((date) => date >= periodFrom);

  return {
    period: { from: periodFrom, to: today, days },
    currentStreak: calculateCurrentStreak({
      scheduledDates,
      completedDates,
      today,
      todayCompleted,
    }),
    longestStreak: calculateLongestStreak(scheduledDates, completedDates),
    completionRate: calculateCompletionRate(periodScheduledDates, periodCompletedDates),
  };
}
