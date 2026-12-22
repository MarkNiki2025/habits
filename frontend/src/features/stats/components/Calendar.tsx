import { Button } from '@/shared/components/Button';
import { addCalendarDays, getWeekStart } from '@/shared/utils/dateHelpers';

type CalendarProps = {
  today: string;
  completedDates: string[];
  isScheduled: (date: string) => boolean;
  onToggle: (date: string) => void;
  disabled?: boolean;
};

const formatter = new Intl.DateTimeFormat('uk-UA', {
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
});

export function Calendar({ today, completedDates, isScheduled, onToggle, disabled = false }: CalendarProps) {
  const start = addCalendarDays(getWeekStart(today), -28);
  const editableFrom = addCalendarDays(today, -6);
  const dates = Array.from({ length: 35 }, (_, index) => addCalendarDays(start, index));

  return (
    <div className="grid w-fit grid-cols-7 gap-1">
      {dates.map((date) => {
        const isFuture = date > today;
        const isDone = completedDates.includes(date);
        const scheduled = isScheduled(date);
        const isEditable = !isFuture && date >= editableFrom && (scheduled || isDone);
        const status = isDone ? 'виконано' : scheduled ? 'не виконано' : 'не заплановано';
        const label = `${formatter.format(new Date(`${date}T00:00:00.000Z`))}, ${status}`;

        const color = isFuture
          ? 'border-dashed! border-indigo-200! bg-surface!'
          : isDone
            ? 'bg-green-500!'
            : scheduled
              ? 'bg-indigo-100!'
              : 'bg-indigo-50!';

        return (
          <Button
            key={date}
            variant="ghost"
            aria-label={label}
            aria-pressed={isDone}
            title={label}
            disabled={disabled || !isEditable}
            onClick={() => onToggle(date)}
            className={`size-11! rounded-md! px-0! shadow-none! disabled:opacity-100! ${color}`}
          />
        );
      })}
    </div>
  );
}