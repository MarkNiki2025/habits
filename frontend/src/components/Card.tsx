import type { HTMLAttributes } from 'react';

type CardProps = HTMLAttributes<HTMLDivElement>;

function classes(base: string, className?: string) {
  return className ? `${base} ${className}` : base;
}

export function Card({ className, ...props }: CardProps) {
  return (
    <section
      className={classes('flex flex-col gap-6 rounded-2xl border border-gray-200 bg-surface p-6 text-gray-900 shadow-sm', className)}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: CardProps) {
  return <header className={classes('flex flex-col gap-1.5', className)} {...props} />;
}

export function CardTitle({ className, ...props }: CardProps) {
  return <h2 className={classes('m-0 text-xl leading-tight font-semibold tracking-tight text-inherit', className)} {...props} />;
}

export function CardDescription({ className, ...props }: CardProps) {
  return <p className={classes('m-0 text-sm leading-relaxed text-gray-500', className)} {...props} />;
}

export function CardContent({ className, ...props }: CardProps) {
  return <div className={classes('min-w-0', className)} {...props} />;
}

export function CardFooter({ className, ...props }: CardProps) {
  return <footer className={classes('flex items-center gap-2 border-t border-gray-200 pt-4', className)} {...props} />;
}
