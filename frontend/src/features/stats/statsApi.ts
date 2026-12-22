import apiClient from '@/shared/utils/apiClient';

export type HabitStats = {
  period: { from: string; to: string; days: number };
  currentStreak: number;
  longestStreak: number;
  completionRate: number | null;
};

export async function getHabitStats(habitId: string, days: 7 | 30 = 30): Promise<HabitStats> {
  const response = await apiClient.get<HabitStats>(`/api/v1/habits/${habitId}/stats`, {
    params: { days },
  });
  return response.data;
}