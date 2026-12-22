
import { useCallback, useEffect, useState } from 'react';

import {
  createCheckIn,
  deleteCheckIn,
  listAllCheckIns,
} from '@/features/checkins/checkinsApi';

import type { Habit } from '@/shared/types';
import { getApiErrorMessage } from '@/shared/utils/apiError';

export function useCheckins(habits: Habit[], date: string) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requestKey, setRequestKey] = useState(0);

  const reload = useCallback(() => {
    setRequestKey((key) => key + 1);
  }, []);

  useEffect(() => {
    let active = true;

    setIsLoading(true);
    setError(null);

    void listAllCheckIns(date, date)
      .then((checkIns) => {
        if (!active) return;

        const checkedIds = new Set(
          checkIns
            .filter((checkIn) => checkIn.date.slice(0, 10) === date)
            .map((checkIn) => checkIn.habitId),
        );

        const result = Object.fromEntries(
          habits.map((habit) => [
            habit.id,
            checkedIds.has(habit.id),
          ]),
        );

        setChecked(result);
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(
            getApiErrorMessage(
              reason,
              'Не вдалося завантажити відмітки.',
            ),
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [date, requestKey]);

  const toggle = useCallback(
    async (habitId: string) => {
      if (pending[habitId]) return;

      const wasChecked = Boolean(checked[habitId]);

      setError(null);

      setPending((current) => ({
        ...current,
        [habitId]: true,
      }));

      setChecked((current) => ({
        ...current,
        [habitId]: !wasChecked,
      }));

      try {
        if (wasChecked) {
          await deleteCheckIn(habitId, date);
        } else {
          await createCheckIn(habitId, date);
        }
      } catch (reason: unknown) {
        setChecked((current) => ({
          ...current,
          [habitId]: wasChecked,
        }));

        setError(
          getApiErrorMessage(
            reason,
            'Не вдалося зберегти відмітку. Спробуй ще раз.',
          ),
        );
      } finally {
        setPending((current) => ({
          ...current,
          [habitId]: false,
        }));
      }
    },
    [checked, date, pending],
  );

  return {
    checked,
    pending,
    isLoading,
    error,
    reload,
    toggle,
  };
}
