import type { ComponentProps } from 'react';
import { HabitCard } from '@/features/habits/components/HabitCard';
import { EmptyState } from '@/shared/components/EmptyState';

type HabitListItem = Omit<ComponentProps<typeof HabitCard>, 'checked' | 'onToggle'> & {
  id: string;
};

type HabitListProps = {
  habits: HabitListItem[];
  completedIds?: string[];
  onToggle?: (id: string) => void;
  emptyDescription?: string;
};

export function HabitList({
  habits,
  completedIds = [],
  onToggle,
  emptyDescription = 'На цей день нічого не заплановано.',
}: HabitListProps) {
  if (habits.length === 0) {
    return <EmptyState icon="🌱" title="Ще немає звичок" description={emptyDescription} />;
  }

  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {habits.map(({ id, ...habit }) => (
        <li key={id}>
          <HabitCard
            {...habit}
            checked={completedIds.includes(id)}
            onToggle={onToggle ? () => onToggle(id) : undefined}
          />
        </li>
      ))}
    </ul>
  );
}