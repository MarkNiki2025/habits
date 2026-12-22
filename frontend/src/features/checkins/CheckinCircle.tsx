import type { ButtonHTMLAttributes } from 'react';
import { Button } from '@/shared/components/Button';

type CheckinCircleProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onToggle'> & {
  checked: boolean;
  label: string;
  onToggle: () => void;
};

export function CheckinCircle({ checked, label, onToggle, className = '', ...props }: CheckinCircleProps) {
  const stateClasses = checked
    ? 'border-green-400! bg-green-400! text-white!'
    : 'border-indigo-200! bg-surface! hover:border-indigo-400!';

  return (
    <Button
      variant="ghost"
      size="sm"
      aria-pressed={checked}
      aria-label={label}
      onClick={onToggle}
      className={`size-8 shrink-0 rounded-full! border-2! px-0! shadow-none! ${stateClasses} ${className}`}
      {...props}
    >
      {checked && <span aria-hidden="true">✓</span>}
    </Button>
  );
}