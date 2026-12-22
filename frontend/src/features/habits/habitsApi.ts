import apiClient from "@/shared/utils/apiClient";
import type { Habit } from "@/shared/types";

type ListHabitsResponse = { habits: Habit[] };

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