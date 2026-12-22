import { CheckinCircle } from '@/features/checkins/CheckinCircle';
import { Card } from '@/shared/components/Card';

type HabitCardProps = {
  title: string;
  icon: string;
  color: string;
  schedule: string;
  streak?: number;
  checked: boolean;
  onToggle: () => void;
};

export function HabitCard({
  title,
  icon,
  color,
  schedule,
  streak,
  checked,
  onToggle,
}: HabitCardProps) {
  return (
    <Card
      className={`flex-row! items-center gap-3! border-indigo-100! p-3.5! shadow-none! ${checked ? 'opacity-60' : ''}`}
    >
      <span
        aria-hidden="true"
        className="grid size-11 shrink-0 place-items-center rounded-xl text-xl"
        style={{ backgroundColor: `color-mix(in srgb, ${color} 15%, white)` }}
      >
        {icon}
      </span>

      <div className="min-w-0 flex-1">
        <h3 className={`m-0 truncate text-[15px] font-semibold text-indigo-950 ${checked ? 'line-through' : ''}`}>
          {title}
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

      <CheckinCircle
        checked={checked}
        label={`Виконано: ${title}`}
        onToggle={onToggle}
      />
    </Card>
  );
}