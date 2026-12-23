
import { useCallback, useEffect, useState } from 'react';

import {
  createCheckIn,
  deleteCheckIn,
  listAllCheckIns,
} from '@/features/checkins/checkinsApi';

import { getApiErrorMessage } from '@/shared/utils/apiError';

export function useCheckins(date: string) {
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

        setChecked(
          Object.fromEntries(
            checkIns.map((checkIn) => [checkIn.habitId, true]),
          ),
        );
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
