import { ProgressRing } from './ProgressRing';

type DaySummaryProps = {
  date: string; 
  completed: number;
  total: number;
};

const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

function formatDate(date: string) {
  const text = dateFormatter.format(new Date(`${date}T00:00:00`));
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function DaySummary({ date, completed, total }: DaySummaryProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="m-0 text-xl font-bold text-indigo-950">{formatDate(date)}</h1>
        <p className="m-0 mt-3 text-xs text-indigo-900/70">
          Виконано {completed} з {total}
        </p>
      </div>
      <ProgressRing completed={completed} total={total} />
    </div>
  );
}