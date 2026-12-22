
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';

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
  const [isMounted, setIsMounted] = useState(open);
  const openRef = useRef(open);

  openRef.current = open;

  useEffect(() => {
    if (open) setIsMounted(true);
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;

    if (open && isMounted && dialog && !dialog.open) {
      dialog.showModal();
    }
  }, [open, isMounted]);

  function handleAnimationComplete() {
    if (!openRef.current) {
      const dialog = ref.current;

      if (dialog?.open) dialog.close();

      setIsMounted(false);
    }
  }

  if (!isMounted) return null;

  return (
    <motion.dialog
      ref={ref}
      aria-labelledby={titleId}
      initial={{ opacity: 0, y: 60, scale: 0.96 }}
      animate={
        open
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: 40, scale: 0.96 }
      }
      transition={{ duration: 0.25, ease: 'easeOut' }}
      onAnimationComplete={handleAnimationComplete}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={classes(
        'm-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-gray-200 bg-surface p-0 text-gray-900 shadow-xl backdrop:bg-black/50',
        className,
      )}
    >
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
          <footer className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            {footer}
          </footer>
        )}
      </div>
    </motion.dialog>
  );
}
