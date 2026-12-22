import apiClient from "@/shared/utils/apiClient";
import type { Habit } from "@/shared/types";

type ListHabitsResponse = { habits: Habit[] };

export async function listHabits(): Promise<Habit[]> {
  const response = await apiClient.get<ListHabitsResponse>("/api/v1/habits");
  return response.data.habits;
}
