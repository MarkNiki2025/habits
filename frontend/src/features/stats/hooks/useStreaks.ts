import { useCallback, useEffect, useState } from 'react';
import { getHabitStats, listHabitsStats } from '@/features/stats/statsApi';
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
    if (habits.length === 0) return;
    let active = true;

    void listHabitsStats()
      .then((stats) => {
        if (active) setStreaks(Object.fromEntries(stats.map((item) => [item.habitId, item.currentStreak])));
      })
      .catch(() => {
        if (active) setStreaks({});
      });

    return () => {
      active = false;
    };
  }, [habits]);

  return { streaks, refresh };
}