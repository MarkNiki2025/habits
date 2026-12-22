
import { useEffect, useState } from 'react';
import type { ComponentProps } from 'react';

import { DragDropProvider } from '@dnd-kit/react';
import { move } from '@dnd-kit/helpers';

import { HabitCard } from '@/features/habits/components/HabitCard';
import { EmptyState } from '@/shared/components/EmptyState';
import { SortableHabit } from './SortableHabit';

export type HabitListItem = Omit<
  ComponentProps<typeof HabitCard>,
  'checked' | 'onToggle'
> & {
  id: string;
};

type HabitListProps = {
  habits: HabitListItem[];
  completedIds?: string[];
  onToggle?: (id: string) => void;
  emptyDescription?: string;
};

const STORAGE_KEY = 'habits-order';

function applySavedOrder(habits: HabitListItem[]): HabitListItem[] {
  try {
    const savedOrder = sessionStorage.getItem(STORAGE_KEY);

    if (!savedOrder) return habits;

    const order = JSON.parse(savedOrder) as string[];
    const orderMap = new Map(
      order.map((id, index) => [id, index]),
    );

    return [...habits].sort(
      (a, b) =>
        (orderMap.get(a.id) ?? Infinity) -
        (orderMap.get(b.id) ?? Infinity),
    );
  } catch {
    return habits;
  }
}

export function HabitList({
  habits,
  completedIds = [],
  onToggle,
  emptyDescription = 'На цей день нічого не заплановано.',
}: HabitListProps) {
  const [items, setItems] = useState<HabitListItem[]>(() =>
    applySavedOrder(habits),
  );

  useEffect(() => {
    setItems((currentItems) => {
      const currentIds = new Set(habits.map((habit) => habit.id));

      const existingItems = currentItems.filter((item) =>
        currentIds.has(item.id),
      );

      const existingIds = new Set(
        existingItems.map((item) => item.id),
      );

      const newItems = habits.filter(
        (habit) => !existingIds.has(habit.id),
      );

      return [
        ...existingItems.map(
          (item) => habits.find((habit) => habit.id === item.id)!,
        ),
        ...newItems,
      ];
    });
  }, [habits]);

  if (items.length === 0) {
    return (
      <EmptyState
        icon="🌱"
        title="Ще немає звичок"
        description={emptyDescription}
      />
    );
  }

  return (
    <DragDropProvider
      onDragEnd={(event) => {
        if (event.canceled) return;

        setItems((currentItems) => {
          const reordered = move(currentItems, event);

          // Зберігаємо порядок усіх звичок, а не лише видимих.
          const previousOrder = (() => {
            try {
              return JSON.parse(
                sessionStorage.getItem(STORAGE_KEY) ?? '[]',
              ) as string[];
            } catch {
              return [];
            }
          })();

          const visibleIds = new Set(
            currentItems.map((item) => item.id),
          );

          const reorderedIds = reordered.map((item) => item.id);

          const hiddenIds = previousOrder.filter(
            (id) => !visibleIds.has(id),
          );

          const newOrder = [...reorderedIds, ...hiddenIds];

          sessionStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(newOrder),
          );

          return reordered;
        });
      }}
    >
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {items.map((habit, index) => (
          <SortableHabit
            key={habit.id}
            habit={{
              ...habit,
              checked: completedIds.includes(habit.id),
              onToggle: onToggle
                ? () => onToggle(habit.id)
                : undefined,
            }}
            index={index}
          />
        ))}
      </ul>
    </DragDropProvider>
  );
}
