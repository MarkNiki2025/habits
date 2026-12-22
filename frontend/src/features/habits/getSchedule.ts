import type { Habit } from '@/shared/types';

export function getSchedule(habit: Habit, date: string) {
  return [...(habit.scheduleVersions ?? [])]
    .sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom))
    .find((version) => version.effectiveFrom.slice(0, 10) <= date);
}