import type { ReactNode } from 'react';
import { Card } from '@/shared/components/Card';

type StatCardProps = {
  label: string;
  value: ReactNode;
};

export function StatCard({ label, value }: StatCardProps) {
  return (
    <Card className="gap-1! border-indigo-100! p-3! shadow-none!">
      <p className="m-0 text-xs text-indigo-900/60">{label}</p>
      <p className="m-0 text-2xl font-bold text-indigo-950">{value}</p>
    </Card>
  );
}