import type { ButtonHTMLAttributes } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

const variants: Record<ButtonVariant, string> = {
  primary: 'border-indigo-500 bg-indigo-500 text-white hover:bg-indigo-600',
  secondary: 'border-gray-200 bg-surface text-gray-900 hover:bg-gray-50',
  ghost: 'border-transparent bg-transparent text-gray-900 hover:bg-gray-100',
  danger: 'border-red-600 bg-red-600 text-white hover:bg-red-700',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
};

function classes(base: string, className?: string) {
  return className ? `${base} ${className}` : base;
}

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classes(
        `inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border font-medium shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${sizes[size]}`,
        className,
      )}
      {...props}
    />
  );
}