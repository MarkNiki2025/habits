import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { logoutUser } from '@/features/auth/authSession';
import { useAuthStore } from '@/features/auth/authStore';
import { Button } from '@/shared/components/Button';
import { ThemeToggle } from './ThemeToggle';

const links = [
  { to: '/', label: 'Сьогодні' },
  { to: '/habits', label: 'Звички' },
  { to: '/stats', label: 'Статистика' },
];

export function AppHeader() {
  const navigate = useNavigate();
  const userName = useAuthStore((state) => state.user?.name);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    await logoutUser();
    navigate('/login', { replace: true });
  }

  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-indigo-100 bg-surface px-5 py-3 text-sm">
      <span className="font-bold text-indigo-500">
        <span aria-hidden="true">◔ </span>Streaky
      </span>

      <nav className="flex gap-3">
        {links.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              isActive ? 'font-semibold text-indigo-950' : 'text-indigo-900/70 hover:text-indigo-950'
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-1 text-indigo-900/70">
        <ThemeToggle />
        {userName && <span className="max-w-32 truncate">{userName} ·</span>}
        <Button
          variant="ghost"
          size="sm"
          className="px-1! font-normal! text-indigo-900/70! shadow-none!"
          onClick={() => void handleLogout()}
          disabled={isLoggingOut}
        >
          Вийти
        </Button>
      </div>
    </header>
  );
}