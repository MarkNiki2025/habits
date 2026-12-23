import type { HTMLAttributes } from 'react';

type SpinnerSize = 'sm' | 'md' | 'lg';

type SpinnerProps = HTMLAttributes<HTMLDivElement> & {
  size?: SpinnerSize;
  label?: string;
};

const sizes: Record<SpinnerSize, string> = {
  sm: 'size-4 border-2',
  md: 'size-8 border-3',
  lg: 'size-12 border-4',
};

function classes(base: string, className?: string) {
  return className ? `${base} ${className}` : base;
}

export function Spinner({
  size = 'md',
  label = 'Завантаження…',
  className,
  ...props
}: SpinnerProps) {
  return (
    <div
      role="status"
      className={classes('inline-flex items-center justify-center', className)}
      {...props}
    >
      <span
        aria-hidden="true"
        className={`animate-spin rounded-full border-gray-200 border-t-gray-900 motion-reduce:animate-none ${sizes[size]}`}
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}