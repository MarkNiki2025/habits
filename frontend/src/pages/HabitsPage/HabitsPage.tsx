import { getSchedule } from '@/features/habits/getSchedule';
import { HabitList } from '@/features/habits/components/HabitList';
import { useHabits } from '@/features/habits/hooks/useHabits';
import { useAuthStore } from '@/features/auth/authStore';
import { AppHeader } from '@/shared/components/AppHeader';
import { Button } from '@/shared/components/Button';
import { getCalendarDateInTimezone, getScheduleText } from '@/shared/utils/dateHelpers';
import { useLocation, useNavigate } from 'react-router-dom';
import { HabitFormModal } from '@/features/habits/components/HabitForm';

export default function HabitsPage() {
  const user = useAuthStore((state) => state.user);
  const { habits, isLoading, error, reload } = useHabits();

  const timezone = user?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  const today = getCalendarDateInTimezone(new Date(), timezone);
  const navigate = useNavigate();
  const location = useLocation();

  function closeForm() {
    navigate(location.state?.from ?? '/habits', { replace: true });
  }

  const items = habits.map((habit) => {
    const schedule = getSchedule(habit, today);

    return {
      id: habit.id,
      title: habit.name,
      icon: habit.icon,
      color: habit.color,
      schedule: schedule ? getScheduleText(schedule.daysOfWeek) : '',
      to: `/habits/${habit.id}`,
    };
  });

  return (
    <div className="min-h-svh bg-indigo-50/50 text-indigo-950">
      <AppHeader />
      <HabitFormModal
        open={location.pathname === '/habits/new'}
        onClose={closeForm}
        onSaved={() => {
          reload();
          closeForm();
        }}
      />
      
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <h1 className="m-0 text-xl font-bold text-indigo-950">Звички</h1>
          <Button onClick={() => navigate('/habits/new')}>+ Нова звичка</Button>
        </div>

        {isLoading ? (
          <p role="status" className="py-12 text-center text-sm">Завантаження…</p>
        ) : error ? (
          <div role="alert" className="flex items-center justify-between gap-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            <span>{error}</span>
            <Button variant="secondary" size="sm" onClick={reload}>Повторити</Button>
          </div>
        ) : (
          <HabitList habits={items} emptyDescription="У тебе поки немає жодної звички." />
        )}
      </main>
    </div>
  );
}