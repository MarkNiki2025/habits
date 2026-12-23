import { useState } from 'react';
import { HabitIcon } from '@/features/habits/components/HabitIcon';
import { useHabits } from '@/features/habits/hooks/useHabits';
import { StatsChart } from '@/features/stats/components/StatsChart';
import { getWeekdayRates, useOverviewStats } from '@/features/stats/hooks/useOverviewStats';
import { AppHeader } from '@/shared/components/AppHeader';
import { Button } from '@/shared/components/Button';
import { Card } from '@/shared/components/Card';
import { EmptyState } from '@/shared/components/EmptyState';

const periods = [7, 30] as const;

export default function StatsPage() {
  const [days, setDays] = useState<7 | 30>(7);
  const habits = useHabits();
  const stats = useOverviewStats(habits.habits, days);
  const error = habits.error ?? stats.error;

  const top = stats.rows
    .flatMap(({ habit, rate }) => (rate === null ? [] : [{ habit, rate }]))
    .sort((a, b) => b.rate - a.rate)
    .slice(0, 3);

  return (
    <div className="min-h-svh bg-indigo-50/50 text-indigo-950">
      <AppHeader />

      <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <h1 className="m-0 text-xl font-bold">Останні {days} днів</h1>
          <div className="flex gap-1">
            {periods.map((period) => (
              <Button
                key={period}
                variant="secondary"
                size="sm"
                aria-pressed={days === period}
                className={`rounded-full! ${days === period ? 'border-indigo-500! bg-indigo-500! text-white!' : ''}`}
                onClick={() => setDays(period)}
              >
                {period} днів
              </Button>
            ))}
          </div>
        </div>

        {error ? (
          <div role="alert" className="flex items-center justify-between gap-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            <span>{error}</span>
            <Button variant="secondary" size="sm" onClick={habits.reload}>Повторити</Button>
          </div>
        ) : habits.isLoading || stats.isLoading ? (
          <p role="status" className="py-12 text-center text-sm">Завантаження…</p>
        ) : habits.habits.length === 0 ? (
          <EmptyState icon="🌱" title="Ще немає даних" description="Додай звичку, щоб побачити статистику." />
        ) : (
          <>
            <Card className="border-indigo-100! p-3! shadow-none!">
              <StatsChart values={getWeekdayRates(stats.rows)} />
            </Card>

            <Card className="gap-2! border-indigo-100! p-4! shadow-none!">
              <h2 className="m-0 text-base font-bold">Найстабільніші</h2>
              {top.map(({ habit, rate }) => (
                <p key={habit.id} className="m-0 flex items-center gap-2 text-sm text-indigo-900/70">
                  <span style={{ color: habit.color }}>
                    <HabitIcon name={habit.icon} />
                  </span>
                  {habit.name} · {Math.round(rate)}%
                </p>
              ))}
            </Card>
          </>
        )}
      </main>
    </div>
  );
}