import { useSortable } from '@dnd-kit/react/sortable';
import { HabitCard } from './HabitCard';
import type { HabitListItem } from './HabitList';
import type { ComponentProps } from 'react';

type SortableHabitProps = {
  habit: HabitListItem &
    Pick<ComponentProps<typeof HabitCard>, 'checked' | 'onToggle'>;
  index: number;
};

export function SortableHabit({ habit, index }: SortableHabitProps) {
  const { ref, handleRef } = useSortable({
    id: habit.id,
    index,
  });

  return (
    <li ref={ref}>
      <HabitCard
        {...habit}
        dragHandleRef={handleRef}
      />
    </li>
  );
}