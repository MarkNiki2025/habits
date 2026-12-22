import apiClient from "@/shared/utils/apiClient";

export type User = {
  id: string;
  email: string;
  name: string;
  timezone: string;
  createdAt: string;
};

type AuthResponse = {
  user: User;
};

export async function login(email: string, password: string): Promise<User> {
  const { data } = await apiClient.post<AuthResponse>("/auth/login", {
    email,
    password,
  });

  return data.user;
}

export async function register(
  name: string,
  email: string,
  password: string,
): Promise<User> {
  const { data } = await apiClient.post<AuthResponse>("/auth/register", {
    name,
    email,
    password,
  });

  return data.user;
}

export async function getMe(): Promise<User> {
  const { data } = await apiClient.get<AuthResponse>("/auth/me");
  return data.user;
}

export async function refresh(): Promise<User> {
  const { data } = await apiClient.post<AuthResponse>("/auth/refresh");
  return data.user;
}

export async function logout(): Promise<void> {
  await apiClient.post("/auth/logout");
}
