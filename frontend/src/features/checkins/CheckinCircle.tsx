type CheckinCircleProps = {
  checked: boolean;
  pending: boolean;
  habitName: string;
  onClick: () => void;
};

export default function CheckinCircle({ checked, pending, habitName, onClick }: CheckinCircleProps) {
  return (
    <button
      className={`grid size-10 shrink-0 place-items-center rounded-full border-2 text-lg font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#4b694f]/20 disabled:cursor-wait disabled:opacity-60 ${checked ? "border-[#4b694f] bg-[#4b694f] text-white" : "border-[#cbd5c5] bg-white text-[#4b694f] hover:border-[#4b694f]"}`}
      type="button"
      aria-label={`${checked ? "Зняти відмітку" : "Відмітити"}: ${habitName}`}
      aria-pressed={checked}
      aria-busy={pending}
      disabled={pending}
      onClick={onClick}
    >
      {pending ? <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" /> : checked ? "✓" : ""}
    </button>
  );
}
