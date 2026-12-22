import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { logoutUser } from '@/features/auth/authSession';
import { useAuthStore } from '@/features/auth/authStore';
import { useCheckins } from '@/features/checkins/useCheckins';
import { HabitList } from '@/features/habits/HabitList';
import { useHabits } from '@/features/habits/useHabits';
import { AppHeader } from '@/shared/components/AppHeader';
import { Button } from '@/shared/components/Button';
import type { Habit } from '@/shared/types';
import { useStreaks } from '@/features/stats/useStreaks';
import {
  getCalendarDateInTimezone,
  getScheduleText,
  getWeekDays,
  getWeekdayIndex,
} from '@/shared/utils/dateHelpers';
import { DaySummary } from './components/DaySummary';
import { WeekStrip } from './components/WeekStrip';

function getSchedule(habit: Habit, date: string) {
  return [...(habit.scheduleVersions ?? [])]
    .sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom))
    .find((version) => version.effectiveFrom.slice(0, 10) <= date);
}

export default function TodayPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const timezone = user?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  const today = getCalendarDateInTimezone(new Date(), timezone);
  const [selectedDate, setSelectedDate] = useState(today);

  const habits = useHabits();
  const checkins = useCheckins(habits.habits, selectedDate);
  const { streaks, refresh: refreshStreak } = useStreaks(habits.habits);

  const scheduled = habits.habits.filter((habit) => {
    if (!habit.scheduleVersions?.length) return true;
    return getSchedule(habit, selectedDate)?.daysOfWeek.includes(getWeekdayIndex(selectedDate));
  });

  const items = scheduled.map((habit) => {
    const schedule = getSchedule(habit, selectedDate);

    return {
      id: habit.id,
      title: habit.name,
      icon: habit.icon,
      color: habit.color,
      streak: streaks[habit.id],
      schedule: schedule ? getScheduleText(schedule.daysOfWeek) : '',
    };
  });

  const completedIds = scheduled.filter((habit) => checkins.checked[habit.id]).map((habit) => habit.id);
  const isLoading = habits.isLoading || checkins.isLoading;
  const error = habits.error ?? checkins.error;

  async function handleLogout() {
    setIsLoggingOut(true);
    await logoutUser();
    navigate('/login', { replace: true });
  }

  function handleRetry() {
    habits.reload();
    checkins.reload();
  }

  return (
    <div className="min-h-svh bg-indigo-50/50 text-indigo-950">
      <AppHeader
        userName={user?.name}
        onLogout={() => void handleLogout()}
        isLoggingOut={isLoggingOut}
      />

      <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-5 py-4">
        <WeekStrip dates={getWeekDays(today)} selectedDate={selectedDate} onSelect={setSelectedDate} />

        {error && (
          <div role="alert" className="flex items-center justify-between gap-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            <span>{error}</span>
            <Button variant="secondary" size="sm" onClick={handleRetry}>Повторити</Button>
          </div>
        )}

        {isLoading ? (
          <p role="status" className="py-12 text-center text-sm">Завантаження…</p>
        ) : habits.error ? null : (
          <>
            <DaySummary date={selectedDate} completed={completedIds.length} total={items.length} />
            <HabitList
              habits={items}
              completedIds={completedIds}
              onToggle={(id) => void checkins.toggle(id).then(() => refreshStreak(id))}
            />
          </>
        )}
      </main>
    </div>
  );
}