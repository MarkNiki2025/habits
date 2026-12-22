import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from "axios";
import type { User } from "@/shared/types";

const AUTH_ENDPOINTS_WITHOUT_REFRESH = new Set([
  "/api/v1/auth/login",
  "/api/v1/auth/register",
  "/api/v1/auth/refresh",
  "/api/v1/auth/logout",
]);

export type AuthAxiosRequestConfig<D = unknown> = AxiosRequestConfig<D> & {
  _skipAuthRefresh?: boolean;
};

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
  _skipAuthRefresh?: boolean;
};

export type AuthHandlers = {
  onRefreshSuccess?: (user: User) => void;
  onUnauthorized?: () => void;
};

type RefreshResponse = {
  user?: User;
};

let refreshPromise: Promise<void> | null = null;
let authHandlers: AuthHandlers = {};

export function setAuthHandlers(handlers: AuthHandlers): void {
  authHandlers = handlers;
}

function getRequestPathname(url: string | undefined): string {
  if (!url) {
    return "";
  }

  try {
    return new URL(url, window.location.origin).pathname;
  } catch {
    return url.split("?")[0] ?? "";
  }
}

function refreshSession(): Promise<void> {
  if (!refreshPromise) {
    refreshPromise = axios
      .post<RefreshResponse>("/api/v1/auth/refresh", undefined, { withCredentials: true })
      .then((response) => {
        if (response.data?.user) {
          authHandlers.onRefreshSuccess?.(response.data.user);
        }
      })
      .catch((refreshError: unknown) => {
        if (axios.isAxiosError(refreshError) && refreshError.response?.status === 401) {
          authHandlers.onUnauthorized?.();
        }
        throw refreshError;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

const apiClient = axios.create({
  baseURL: "/",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || !error.response || error.response.status !== 401) {
      return Promise.reject(error);
    }

    const originalRequest = error.config as RetryableRequestConfig | undefined;
    if (!originalRequest || originalRequest._retry || originalRequest._skipAuthRefresh) {
      return Promise.reject(error);
    }

    const pathname = getRequestPathname(originalRequest.url);
    if (AUTH_ENDPOINTS_WITHOUT_REFRESH.has(pathname)) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    await refreshSession();
    return apiClient(originalRequest);
  },
);

export default apiClient;
