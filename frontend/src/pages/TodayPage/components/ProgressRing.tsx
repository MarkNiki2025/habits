type ProgressRingProps = {
  completed: number;
  total: number;
};

export function ProgressRing({ completed, total }: ProgressRingProps) {
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div
      role="progressbar"
      aria-label="Прогрес за день"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="relative size-18 shrink-0"
    >
      <svg viewBox="0 0 72 72" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="36" cy="36" r="32" fill="none" strokeWidth="8" className="stroke-indigo-100" />
        {percent > 0 && (
          <circle
            cx="36"
            cy="36"
            r="32"
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray={`${percent} 100`}
            className="stroke-indigo-500 transition-all"
          />
        )}
      </svg>
      <span className="absolute inset-0 grid place-items-center text-sm font-bold text-indigo-950">
        {percent}%
      </span>
    </div>
  );
}