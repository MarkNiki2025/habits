import { useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/Button';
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
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0 flex-1">
        <h1 className="m-0 text-xl font-bold text-indigo-950">{formatDate(date)}</h1>
        <p className="m-0 mt-3 text-xs text-indigo-900/70">
          Виконано {completed} з {total}
        </p>
      </div>

      <Button
        size="sm"
        className="shrink-0 rounded-full! border-indigo-500! bg-indigo-500! hover:bg-indigo-600!"
        onClick={() => navigate('/habits/new', { state: { from: '/' } })}
      >
        + Нова звичка
      </Button>

      <ProgressRing completed={completed} total={total} />
    </div>
  );
}