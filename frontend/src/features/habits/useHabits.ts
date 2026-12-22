import { useCallback, useEffect, useState } from "react";
import { listHabits } from "@/features/habits/habitsApi";
import type { Habit } from "@/shared/types";
import { getApiErrorMessage } from "@/shared/utils/apiError";

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requestKey, setRequestKey] = useState(0);
  const reload = useCallback(() => setRequestKey((key) => key + 1), []);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError(null);
    void listHabits()
      .then((nextHabits) => {
        if (active) setHabits(nextHabits.filter((habit) => !habit.archived));
      })
      .catch((reason: unknown) => {
        if (active) setError(getApiErrorMessage(reason, "Не вдалося завантажити звички."));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [requestKey]);

  return { habits, isLoading, error, reload };
}
