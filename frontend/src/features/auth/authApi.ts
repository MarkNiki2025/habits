import apiClient, { type AuthAxiosRequestConfig } from "@/shared/utils/apiClient";
import type { User } from "@/shared/types";

export type { User };

type AuthResponse = {
  user: User;
};

function isValidTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

export function detectUserTimezone(): string {
  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timeZone && isValidTimeZone(timeZone)) {
      return timeZone;
    }
  } catch {
    // Fall back to UTC if browser timezone detection is unavailable.
  }

  return "UTC";
}

export async function login(email: string, password: string): Promise<User> {
  const { data } = await apiClient.post<AuthResponse>("/api/v1/auth/login", {
    email,
    password,
  });

  return data.user;
}

export async function register(
  name: string,
  email: string,
  password: string,
  timezone: string,
): Promise<User> {
  const { data } = await apiClient.post<AuthResponse>("/api/v1/auth/register", {
    name,
    email,
    password,
    timezone,
  });

  return data.user;
}

export async function getMe(options?: { skipAuthRefresh?: boolean }): Promise<User> {
  const config: AuthAxiosRequestConfig = options?.skipAuthRefresh
    ? { _skipAuthRefresh: true }
    : {};
  const { data } = await apiClient.get<AuthResponse>("/api/v1/auth/me", config);
  return data.user;
}

export async function refresh(): Promise<User> {
  const { data } = await apiClient.post<AuthResponse>("/api/v1/auth/refresh");
  return data.user;
}

export async function logout(): Promise<void> {
  await apiClient.post("/api/v1/auth/logout");
}
