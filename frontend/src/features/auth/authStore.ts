import { create } from "zustand";
import type { User } from "@/shared/types";

export type AuthStatus =
  | "idle"
  | "loading"
  | "authenticated"
  | "unauthenticated"
  | "error";

type AuthState = {
  user: User | null;
  status: AuthStatus;
  initError: string | null;
  setUser: (user: User) => void;
  setStatus: (status: AuthStatus) => void;
  setInitError: (message: string) => void;
  clearSession: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: "idle",
  initError: null,
  setUser: (user) =>
    set({
      user,
      status: "authenticated",
      initError: null,
    }),
  setStatus: (status) =>
    set((state) => ({
      status,
      initError: status === "loading" ? null : state.initError,
    })),
  setInitError: (message) =>
    set({
      user: null,
      status: "error",
      initError: message,
    }),
  clearSession: () =>
    set({
      user: null,
      status: "unauthenticated",
      initError: null,
    }),
}));

export const selectIsAuthenticated = (state: AuthState): boolean =>
  state.status === "authenticated" && state.user !== null;

export const selectIsInitializing = (state: AuthState): boolean =>
  state.status === "idle" || state.status === "loading";

export const selectIsInitError = (state: AuthState): boolean =>
  state.status === "error";
