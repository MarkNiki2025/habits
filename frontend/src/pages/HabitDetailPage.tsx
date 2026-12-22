import { useParams } from 'react-router-dom';
import { AppHeader } from '@/shared/components/AppHeader';

export default function HabitDetailPage() {
  const { id } = useParams();

  return (
    <div className="min-h-svh bg-indigo-50/50 text-indigo-950">
      <AppHeader />

      <main className="mx-auto w-full max-w-2xl px-5 py-4">
        <h1 className="m-0 text-xl font-bold">Деталі звички</h1>
        <p className="text-sm text-indigo-900/70">ID: {id}</p>
      </main>
    </div>
  );
}