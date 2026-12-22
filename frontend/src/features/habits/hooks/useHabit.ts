import { useCallback, useEffect, useState } from 'react';
import { getHabit } from '@/features/habits/habitsApi';
import type { Habit } from '@/shared/types';
import { getApiErrorMessage } from '@/shared/utils/apiError';

export function useHabit(id: string) {
  const [habit, setHabit] = useState<Habit | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requestKey, setRequestKey] = useState(0);
  const reload = useCallback(() => setRequestKey((key) => key + 1), []);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError(null);

    void getHabit(id)
      .then((nextHabit) => {
        if (active) setHabit(nextHabit);
      })
      .catch((reason: unknown) => {
        if (active) setError(getApiErrorMessage(reason, 'Не вдалося завантажити звичку.'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, requestKey]);

  return { habit, isLoading, error, reload };
}