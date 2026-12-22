import { useCallback, useEffect, useState } from 'react';
import { createCheckIn, deleteCheckIn, listCheckInsInRange } from '@/features/checkins/checkinsApi';
import { getHabitStats, type HabitStats } from '@/features/stats/statsApi';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { addCalendarDays, getWeekStart } from '@/shared/utils/dateHelpers';
import type { CheckIn } from '@/shared/types';

export function useHabitActivity(habitId: string, today: string) {
  const [stats, setStats] = useState<HabitStats | null>(null);
  const [completedDates, setCompletedDates] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requestKey, setRequestKey] = useState(0);
  const reload = useCallback(() => setRequestKey((key) => key + 1), []);

  useEffect(() => {
    let active = true;
    const from = addCalendarDays(getWeekStart(today), -28);
    setIsLoading(true);
    setError(null);

    void Promise.all([getHabitStats(habitId, 30), listCheckInsInRange(habitId, from, today)])
      .then(([nextStats, checkIns]) => {
        if (!active) return;
        setStats(nextStats);
        setCompletedDates(checkIns.map((checkIn:CheckIn) => checkIn.date.slice(0, 10)));
      })
      .catch((reason: unknown) => {
        if (active) setError(getApiErrorMessage(reason, 'Не вдалося завантажити активність.'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [habitId, today, requestKey]);

  async function toggle(date: string) {
    if (isPending) return;
    const wasDone = completedDates.includes(date);
    const previous = completedDates;
    setIsPending(true);
    setError(null);
    setCompletedDates(wasDone ? previous.filter((item) => item !== date) : [...previous, date]);

    try {
      if (wasDone) await deleteCheckIn(habitId, date);
      else await createCheckIn(habitId, date);
    } catch (reason: unknown) {
      setCompletedDates(previous);
      setError(getApiErrorMessage(reason, 'Не вдалося зберегти відмітку.'));
      setIsPending(false);
      return;
    }

    try {
      setStats(await getHabitStats(habitId, 30));
    } catch (reason: unknown) {
      setError(getApiErrorMessage(reason, 'Не вдалося оновити статистику.'));
    } finally {
      setIsPending(false);
    }
  }

  return { stats, completedDates, isLoading, isPending, error, reload, toggle };
}