import {
  Apple,
  Book,
  Brain,
  Circle,
  Droplet,
  Dumbbell,
  Footprints,
  Moon,
  type LucideIcon,
} from 'lucide-react';

const habitIcons: Record<string, LucideIcon> = {
  droplet: Droplet,
  book: Book,
  walk: Footprints,
  apple: Apple,
  brain: Brain,
  dumbbell: Dumbbell,
  moon: Moon,
};

export function HabitIcon({ name }: { name: string }) {
  const Icon = habitIcons[name] ?? Circle;

  return <Icon aria-hidden="true" className="size-5" />;
}