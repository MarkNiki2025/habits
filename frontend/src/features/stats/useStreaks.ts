import { useCallback, useEffect, useState } from 'react';
import { getHabitStats } from '@/features/stats/statsApi';
import type { Habit } from '@/shared/types';

export function useStreaks(habits: Habit[]) {
  const [streaks, setStreaks] = useState<Record<string, number>>({});

  const refresh = useCallback(async (habitId: string) => {
    try {
      const stats = await getHabitStats(habitId);
      setStreaks((current) => ({ ...current, [habitId]: stats.currentStreak }));
    } catch {
      setStreaks((current) => {
        const next = { ...current };
        delete next[habitId];
        return next;
      });
    }
  }, []);

  useEffect(() => {
    habits.forEach((habit) => void refresh(habit.id));
  }, [habits, refresh]);

  return { streaks, refresh };
}