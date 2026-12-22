import { useEffect, useId, useRef, type ReactNode } from 'react';

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
};

function classes(base: string, className?: string) {
  return className ? `${base} ${className}` : base;
}

export function Modal({ open, onClose, title, children, footer, className }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={classes(
        'm-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-gray-200 bg-surface p-0 text-gray-900 shadow-xl backdrop:bg-black/50',
        className,
      )}
    >
      {open && (
        <div className="flex flex-col gap-6 p-6">
          <header className="flex items-start justify-between gap-4">
            <h2 id={titleId} className="m-0 text-xl leading-tight font-semibold tracking-tight">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрити"
              className="cursor-pointer rounded-md px-2 text-xl leading-none text-gray-500 hover:bg-gray-100 hover:text-gray-900"
            >
              ×
            </button>
          </header>
          <div className="min-w-0">{children}</div>
          {footer && (
            <footer className="flex justify-end gap-2 border-t border-gray-200 pt-4">{footer}</footer>
          )}
        </div>
      )}
    </dialog>
  );
}