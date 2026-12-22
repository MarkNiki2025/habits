import { addCalendarDays, weekdayForCalendarDate } from "../../shared/utils/calendar.js";

export interface ScheduleVersion {
  effectiveFrom: string;
  effectiveTo: string | null;
  daysOfWeek: number[];
}

export function resolveScheduleVersion(
  versions: ScheduleVersion[],
  date: string,
): ScheduleVersion | null {
  return [...versions]
    .sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom))
    .find((version) =>
      version.effectiveFrom <= date &&
      (version.effectiveTo === null || version.effectiveTo >= date),
    ) ?? null;
}

export function scheduledDatesForRange(
  versions: ScheduleVersion[],
  from: string,
  to: string,
): string[] {
  const dates: string[] = [];
  for (let date = from; date <= to; date = addCalendarDays(date, 1)) {
    const version = resolveScheduleVersion(versions, date);
    if (version?.daysOfWeek.includes(weekdayForCalendarDate(date))) dates.push(date);
  }
  return dates;
}

export interface StreakInput {
  scheduledDates: string[];
  completedDates: string[];
  today: string;
  todayCompleted?: boolean;
}

export function calculateCurrentStreak(input: StreakInput): number {
  const scheduled = [...new Set(input.scheduledDates)].sort();
  const completed = new Set(input.completedDates);

  let index = scheduled.length - 1;
  if (scheduled[index] > input.today) {
    while (index >= 0 && scheduled[index] > input.today) index--;
  }

  if (scheduled[index] === input.today) {
    if (input.todayCompleted === false || (input.todayCompleted === undefined && !completed.has(input.today))) index--;
  } else if (scheduled[index] > input.today) {
    index--;
  }

  if (index < 0) return 0;
  let streak = 0;
  while (index >= 0 && scheduled[index] <= input.today) {
    const date = scheduled[index];
    if (!completed.has(date)) break;
    streak++;
    index--;
  }
  return streak;
}

export function calculateLongestStreak(scheduledDates: string[], completedDates: string[]): number {
  const completed = new Set(completedDates);
  let longest = 0;
  let current = 0;
  for (const date of [...new Set(scheduledDates)].sort()) {
    if (completed.has(date)) {
      current++;
      longest = Math.max(longest, current);
    } else {
      current = 0;
    }
  }
  return longest;
}

export function calculateCompletionRate(scheduledDates: string[], completedDates: string[]): number | null {
  const scheduled = new Set(scheduledDates);
  if (scheduled.size === 0) return null;
  const completedScheduled = [...scheduled].filter((date) => completedDates.includes(date)).length;
  return (completedScheduled / scheduled.size) * 100;
}
