
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '@/features/auth/authStore';
import { getSchedule } from '@/features/habits/getSchedule';
import { HabitIcon } from '@/features/habits/components/HabitIcon';
import { archiveHabit } from '@/features/habits/habitsApi';
import { useHabit } from '@/features/habits/hooks/useHabit';
import { Calendar } from '@/features/stats/components/Calendar';
import { StatCard } from '@/features/stats/components/StatCard';
import { useHabitActivity } from '@/features/stats/hooks/useHabitActivity';
import { AppHeader } from '@/shared/components/AppHeader';
import { Button } from '@/shared/components/Button';
import { Modal } from '@/shared/components/Modal';
import { getApiErrorMessage } from '@/shared/utils/apiError';
import { getCalendarDateInTimezone, getWeekdayIndex } from '@/shared/utils/dateHelpers';
import { HabitFormModal } from '@/features/habits/components/HabitForm';

export default function HabitDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const timezone = user?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  const today = getCalendarDateInTimezone(new Date(), timezone);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const { habit, isLoading, error, reload } = useHabit(id);
  const activity = useHabitActivity(id, today);

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [archiveError, setArchiveError] = useState<string | null>(null);

  function isScheduled(date: string) {
    if (!habit) return false;
    if (!habit.scheduleVersions?.length) return true;
    return getSchedule(habit, date)?.daysOfWeek.includes(getWeekdayIndex(date)) ?? false;
  }

  function closeConfirm() {
    setIsConfirmOpen(false);
    setArchiveError(null);
  }

  async function handleArchive() {
    setIsArchiving(true);
    setArchiveError(null);

    try {
      await archiveHabit(id);
      navigate('/habits', { replace: true });
    } catch (reason: unknown) {
      setArchiveError(getApiErrorMessage(reason, 'Не вдалося архівувати звичку.'));
      setIsArchiving(false);
    }
  }

  const pageError = error ?? activity.error;
  const { stats } = activity;

  return (
    <div className="min-h-svh bg-indigo-50/50 text-indigo-950">
      <AppHeader />

      <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-5 py-4">
        {pageError && (
          <div role="alert" className="flex items-center justify-between gap-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            <span>{pageError}</span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                reload();
                activity.reload();
              }}
            >
              Повторити
            </Button>
          </div>
        )}

        {isLoading || activity.isLoading ? (
          <p role="status" className="py-12 text-center text-sm">Завантаження…</p>
        ) : habit && stats ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="m-0 flex min-w-0 items-center gap-2 text-xl font-bold">
                <span style={{ color: habit.color }}>
                  <HabitIcon name={habit.icon} />
                </span>
                <span className="truncate">{habit.name}</span>
              </h1>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setIsEditOpen(true)}>Редагувати</Button>
                <Button variant="secondary" onClick={() => setIsConfirmOpen(true)}>В архів</Button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <StatCard label="Поточна серія" value={`🔥 ${stats.currentStreak}`} />
              <StatCard label="Найкраща серія" value={stats.longestStreak} />
              <StatCard
                label="Виконання 30 днів"
                value={stats.completionRate === null ? '—' : `${Math.round(stats.completionRate)}%`}
              />
            </div>

            <section className="flex flex-col gap-2">
              <h2 className="m-0 text-xs font-bold tracking-wide text-indigo-900/60 uppercase">
                Остання активність
              </h2>
              <Calendar
                today={today}
                completedDates={activity.completedDates}
                isScheduled={isScheduled}
                onToggle={(date) => void activity.toggle(date)}
                disabled={activity.isPending}
              />
              <p className="m-0 text-xs text-indigo-900/60">
                Клік по клітинці змінює відмітку за останні 7 днів
              </p>
            </section>
          </>
        ) : null}
      </main>
      {habit && (
        <HabitFormModal
          open={isEditOpen}
          habit={habit}
          onClose={() => setIsEditOpen(false)}
          onSaved={() => {
            setIsEditOpen(false);
            reload();
            activity.reload();
          }}
        />
      )}
      <Modal
        open={isConfirmOpen}
        onClose={closeConfirm}
        title="Архівувати звичку?"
        footer={
          <>
            <Button variant="secondary" onClick={closeConfirm}>Скасувати</Button>
            <Button variant="danger" onClick={() => void handleArchive()} disabled={isArchiving}>
              В архів
            </Button>
          </>
        }
      >
        <p className="m-0 text-sm">Звичка зникне зі списку.</p>
        {archiveError && <p role="alert" className="m-0 mt-2 text-sm text-red-600">{archiveError}</p>}
      </Modal>
    </div>
  );
}