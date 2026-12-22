import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';

type InputProps = ComponentPropsWithRef<'input'> & {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
};

function classes(base: string, className?: string) {
  return className ? `${base} ${className}` : base;
}

export function Input({
  id,
  label,
  hint,
  error,
  className,
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const message = error || hint;
  const messageId = message ? `${inputId}-message` : undefined;

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-gray-900">
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={error ? true : ariaInvalid}
        aria-describedby={[describedBy, messageId].filter(Boolean).join(' ') || undefined}
        className={classes(
          `h-10 w-full rounded-lg border bg-surface px-3 text-sm text-gray-900 shadow-sm transition-colors placeholder:text-gray-400 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
            error
              ? 'border-red-600 focus-visible:outline-red-600'
              : 'border-gray-200 focus-visible:outline-gray-900'
          }`,
          className,
        )}
        {...props}
      />
      {message && (
        <p id={messageId} className={`m-0 text-sm ${error ? 'text-red-600' : 'text-gray-500'}`}>
          {message}
        </p>
      )}
    </div>
  );
}