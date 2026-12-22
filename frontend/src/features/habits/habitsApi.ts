import apiClient from "@/shared/utils/apiClient";
import type { Habit } from "@/shared/types";

type ListHabitsResponse = { habits: Habit[] };

export type HabitInput = {
  name: string;
  icon: string;
  color: string;
  daysOfWeek: number[];
};

export async function listHabits(): Promise<Habit[]> {
  const response = await apiClient.get<ListHabitsResponse>("/api/v1/habits");
  return response.data.habits;
}

export async function getHabit(id: string): Promise<Habit> {
  const response = await apiClient.get<Habit>(`/api/v1/habits/${id}`);
  return response.data;
}

export async function archiveHabit(id: string): Promise<void> {
  await apiClient.post(`/api/v1/habits/${id}/archive`);
}

export async function createHabit(input: HabitInput): Promise<void> {
  await apiClient.post('/api/v1/habits', input);
}

export async function updateHabit(id: string, input: HabitInput): Promise<void> {
  await apiClient.patch(`/api/v1/habits/${id}`, input);
}