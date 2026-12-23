import { HttpError } from "../../shared/utils/errors.js";
import {
  addCalendarDays,
  calendarDateString,
  parseCalendarDate,
  todayInTimezone,
} from "../../shared/utils/calendar.js";
import {
  findActiveHabitsWithHistory,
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
import type { HabitStatsListItemDto, HabitStatsResponseDto } from "./dto/response.dto.js";

interface ScheduleVersionRow {
  effectiveFrom: Date;
  effectiveTo: Date | null;
  daysOfWeek: number[];
}

function assertPeriod(days: number) {
  if (![7, 30].includes(days)) throw new HttpError(400, "days must be 7 or 30");
}

async function currentDateFor(userId: string) {
  const user = await findUserOrThrow(userId);
  const today = todayInTimezone(user.timezone);
  const todayDate = parseCalendarDate(today);
  if (!todayDate) throw new HttpError(500, "Unable to determine current calendar date");
  return { today, todayDate };
}

function scheduledDatesSinceStart(versions: ScheduleVersionRow[], to: string): string[] {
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

function calculateStats(
  versions: ScheduleVersionRow[],
  checkIns: { date: Date }[],
  today: string,
  days: number,
): HabitStatsResponseDto {
  const periodFrom = addCalendarDays(today, -(days - 1));
  const scheduledDates = scheduledDatesSinceStart(versions, today);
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

export async function habitStats(
  userId: string,
  habitId: string,
  days: number,
): Promise<HabitStatsResponseDto> {
  assertPeriod(days);
  const habit = await findOwnedHabit(habitId, userId);
  if (!habit) throw new HttpError(404, "Habit not found");
  const { today, todayDate } = await currentDateFor(userId);
  const versions = await findScheduleVersions(habitId);
  const checkIns = await findCheckInsUntil(habitId, userId, todayDate);

  return calculateStats(versions, checkIns, today, days);
}

export async function allHabitsStats(
  userId: string,
  days: number,
): Promise<HabitStatsListItemDto[]> {
  assertPeriod(days);
  const { today, todayDate } = await currentDateFor(userId);
  const habits = await findActiveHabitsWithHistory(userId, todayDate);

  return habits.map((habit) => ({
    habitId: habit.id,
    ...calculateStats(habit.scheduleVersions, habit.checkIns, today, days),
  }));
}
