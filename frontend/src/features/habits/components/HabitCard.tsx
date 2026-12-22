import { Link } from 'react-router-dom';
import { CheckinCircle } from '@/features/checkins/CheckinCircle';
import { HabitIcon } from '@/features/habits/components/HabitIcon';
import { Card } from '@/shared/components/Card';

type HabitCardProps = {
  title: string;
  icon: string;
  color: string;
  schedule: string;
  streak?: number;
  checked?: boolean;
  onToggle?: () => void;
  to?: string;
};

export function HabitCard({
  title,
  icon,
  color,
  schedule,
  streak,
  checked = false,
  onToggle,
  to,
}: HabitCardProps) {
  return (
    <Card
      className={`relative flex-row! items-center gap-3! border-indigo-100! p-3.5! shadow-none! ${to ? 'hover:border-indigo-300!' : ''} ${checked ? 'opacity-60' : ''}`}
    >
      <span
        className="grid size-11 shrink-0 place-items-center rounded-xl"
        style={{ color, backgroundColor: `color-mix(in srgb, ${color} 15%, var(--color-surface))` }}
      >
        <HabitIcon name={icon} />
      </span>

      <div className="min-w-0 flex-1">
        <h3 className={`m-0 truncate text-[15px] font-semibold text-indigo-950 ${checked ? 'line-through' : ''}`}>
          {to ? (
            <Link to={to} className="after:absolute after:inset-0 after:rounded-2xl">
              {title}
            </Link>
          ) : (
            title
          )}
        </h3>
        <p className="m-0 mt-1 text-xs text-indigo-900/60">{schedule}</p>
      </div>

      {streak !== undefined && (
        <span className="shrink-0 text-sm font-bold text-orange-600">
          <span aria-hidden="true">🔥 </span>
          <span className="sr-only">Серія: </span>
          {streak}
        </span>
      )}

      {onToggle && (
        <CheckinCircle checked={checked} label={`Виконано: ${title}`} onToggle={onToggle} />
      )}
    </Card>
  );
}