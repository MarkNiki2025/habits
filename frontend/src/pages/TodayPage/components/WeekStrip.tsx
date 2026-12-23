import { Button } from '@/components/Button';

type WeekStripProps = {
  dates: string[];
  today: string;
  selectedDate: string;
  onSelect: (date: string) => void;
};

const weekdayFormatter = new Intl.DateTimeFormat('uk-UA', { weekday: 'short' });

export function WeekStrip({ dates, today, selectedDate, onSelect }: WeekStripProps) {
  return (
    <div className="grid grid-cols-7 gap-1">
      {dates.map((date) => {
        const day = new Date(`${date}T00:00:00`);
        const isSelected = date === selectedDate;

        return (
          <Button
            key={date}
            variant="ghost"
            aria-pressed={isSelected}
            disabled={date > today}
            onClick={() => onSelect(date)}
            className={`h-13! min-w-0 flex-col gap-0.5! rounded-xl! px-0! shadow-none! ${
              isSelected
                ? 'bg-indigo-500! text-white!'
                : 'bg-surface! text-indigo-900/70! hover:bg-indigo-50!'
            }`}
          >
            <span className="text-xs capitalize">{weekdayFormatter.format(day)}</span>
            <span className="text-xs font-bold">{day.getDate()}</span>
          </Button>
        );
      })}
    </div>
  );
}