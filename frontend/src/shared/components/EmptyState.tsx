import type { HTMLAttributes, ReactNode } from 'react';

type EmptyStateProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
};

function classes(base: string, className?: string) {
  return className ? `${base} ${className}` : base;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={classes('flex flex-col items-center gap-3 rounded-2xl border border-dashed border-gray-300 bg-surface px-6 py-12 text-center text-gray-900', className)}
      {...props}
    >
      {icon && (
        <div aria-hidden="true" className="flex size-12 items-center justify-center rounded-full bg-gray-100 text-2xl">
          {icon}
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <h2 className="m-0 text-lg font-semibold tracking-tight">{title}</h2>
        {description && (
          <p className="m-0 max-w-sm text-sm leading-relaxed text-gray-500">{description}</p>
        )}
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}