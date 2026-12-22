
import apiClient from "@/shared/utils/apiClient";
import type { CheckIn } from "@/shared/types";

export async function listCheckIns(
  habitId: string,
  date: string,
): Promise<CheckIn[]> {
  const response = await apiClient.get<CheckIn[]>(
    `/api/v1/habits/${habitId}/check-ins`,
    {
      params: { from: date, to: date },
    },
  );

  return response.data;
}

export async function listAllCheckIns(
  from: string,
  to: string,
): Promise<CheckIn[]> {
  const response = await apiClient.get<CheckIn[]>(
    "/api/v1/habits/check-ins",
    {
      params: { from, to },
    },
  );

  return response.data;
}

export async function createCheckIn(
  habitId: string,
  date: string,
): Promise<CheckIn> {
  const response = await apiClient.post<CheckIn>(
    `/api/v1/habits/${habitId}/check-ins`,
    { date },
  );

  return response.data;
}

export async function deleteCheckIn(
  habitId: string,
  date: string,
): Promise<void> {
  await apiClient.delete(
    `/api/v1/habits/${habitId}/check-ins/${date}`,
  );
}

export async function listCheckInsInRange(
  habitId: string,
  from: string,
  to: string,
): Promise<CheckIn[]> {
  const response = await apiClient.get<CheckIn[]>(
    `/api/v1/habits/${habitId}/check-ins`,
    {
      params: { from, to },
    },
  );

  return response.data;
}
