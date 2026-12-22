import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/shared/components/Button';
import { toggleTheme } from '@/shared/utils/theme';

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));
  const Icon = isDark ? Sun : Moon;

  return (
    <Button
      variant="ghost"
      size="sm"
      className="px-2! shadow-none!"
      aria-label={isDark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему'}
      onClick={() => setIsDark(toggleTheme())}
    >
      <Icon aria-hidden="true" className="size-4" />
    </Button>
  );
}