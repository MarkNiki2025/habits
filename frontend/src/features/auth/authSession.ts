import axios from "axios";
import { setAuthHandlers } from "@/shared/utils/apiClient";
import { getApiErrorMessage } from "@/shared/utils/apiError";
import type { User } from "@/shared/types";
import {
  getMe,
  login,
  logout,
  register,
} from "@/features/auth/authApi";
import { useAuthStore } from "@/features/auth/authStore";

// Non-secret UX hint to avoid unnecessary /auth/refresh calls for logged-out visitors.
// Never treat this value as proof of authentication; HttpOnly cookies are authoritative.
const SESSION_HINT_KEY = "habitly_has_session";

let handlersRegistered = false;
let initPromise: Promise<void> | null = null;

function hasSessionHint(): boolean {
  try {
    return window.localStorage.getItem(SESSION_HINT_KEY) === "1";
  } catch {
    return false;
  }
}

function setSessionHint(): void {
  try {
    window.localStorage.setItem(SESSION_HINT_KEY, "1");
  } catch {
    // Ignore storage errors (e.g., restricted browsing mode).
  }
}

function clearSessionHint(): void {
  try {
    window.localStorage.removeItem(SESSION_HINT_KEY);
  } catch {
    // Ignore storage errors (e.g., restricted browsing mode).
  }
}

function registerAuthHandlers(): void {
  if (handlersRegistered) {
    return;
  }

  setAuthHandlers({
    onRefreshSuccess: (user) => {
      setSessionHint();
      useAuthStore.getState().setUser(user);
    },
    onUnauthorized: () => {
      clearSessionHint();
      useAuthStore.getState().clearSession();
    },
  });

  handlersRegistered = true;
}

export function initializeAuth(): Promise<void> {
  registerAuthHandlers();

  if (initPromise) {
    return initPromise;
  }

  const currentStatus = useAuthStore.getState().status;
  if (currentStatus === "authenticated" || currentStatus === "unauthenticated") {
    return Promise.resolve();
  }

  useAuthStore.getState().setStatus("loading");

  const hasHint = hasSessionHint();

  initPromise = (async () => {
    try {
      const user = await getMe(hasHint ? undefined : { skipAuthRefresh: true });
      setSessionHint();
      useAuthStore.getState().setUser(user);
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        clearSessionHint();
        useAuthStore.getState().clearSession();
        return;
      }

      // Preserve the session hint on temporary failures (429, network/offline, 5xx).
      const message = getApiErrorMessage(
        error,
        "Unable to verify your session. Please try again.",
      );
      useAuthStore.getState().setInitError(message);
    } finally {
      initPromise = null;
    }
  })();

  return initPromise;
}

export async function loginUser(email: string, password: string): Promise<User> {
  registerAuthHandlers();
  const user = await login(email, password);
  setSessionHint();
  useAuthStore.getState().setUser(user);
  return user;
}

export async function registerUser(
  name: string,
  email: string,
  password: string,
  timezone: string,
): Promise<User> {
  registerAuthHandlers();
  const user = await register(name, email, password, timezone);
  setSessionHint();
  useAuthStore.getState().setUser(user);
  return user;
}

export async function logoutUser(): Promise<void> {
  registerAuthHandlers();
  try {
    await logout();
  } catch {
    console.warn("Server logout failed; clearing local session state.");
  } finally {
    clearSessionHint();
    useAuthStore.getState().clearSession();
  }
}
