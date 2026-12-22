import { useEffect, useState } from 'react';
import { listCheckInsInRange } from '@/features/checkins/checkinsApi';
import { getSchedule } from '@/features/habits/getSchedule';
import { getHabitStats } from '@/features/stats/statsApi';
import type { Habit } from '@/shared/types';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { addCalendarDays, getWeekdayIndex } from '@/shared/utils/dateHelpers';

type Row = {
  habit: Habit;
  rate: number | null;
  from: string;
  to: string;
  completedDates: Set<string>;
};

type Result = {
  habits: Habit[];
  days: 7 | 30;
  rows: Row[];
  error: string | null;
};

async function loadRow(habit: Habit, days: 7 | 30): Promise<Row> {
  const { period, completionRate } = await getHabitStats(habit.id, days);
  const checkIns = await listCheckInsInRange(habit.id, period.from, period.to);

  return {
    habit,
    rate: completionRate,
    from: period.from,
    to: period.to,
    completedDates: new Set(checkIns.map((checkIn) => checkIn.date.slice(0, 10))),
  };
}

export function getWeekdayRates(rows: Row[]) {
  const scheduled = Array<number>(7).fill(0);
  const completed = Array<number>(7).fill(0);

  rows.forEach(({ habit, from, to, completedDates }) => {
    for (let date = from; date <= to; date = addCalendarDays(date, 1)) {
      const weekday = getWeekdayIndex(date);
      if (!getSchedule(habit, date)?.daysOfWeek.includes(weekday)) continue;
      scheduled[weekday] += 1;
      if (completedDates.has(date)) completed[weekday] += 1;
    }
  });

  return [1, 2, 3, 4, 5, 6, 0].map((weekday) =>
    scheduled[weekday] ? Math.round((completed[weekday] / scheduled[weekday]) * 100) : 0,
  );
}

export function useOverviewStats(habits: Habit[], days: 7 | 30) {
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    let active = true;

    void Promise.all(habits.map((habit) => loadRow(habit, days)))
      .then((rows) => {
        if (active) setResult({ habits, days, rows, error: null });
      })
      .catch((reason: unknown) => {
        const error = getApiErrorMessage(reason, 'Не вдалося завантажити статистику.');
        if (active) setResult({ habits, days, rows: [], error });
      });

    return () => {
      active = false;
    };
  }, [habits, days]);

  const isLoading = result?.habits !== habits || result.days !== days;

  return { rows: result?.rows ?? [], error: result?.error ?? null, isLoading };
}