import { Navigate, Outlet, useLocation } from "react-router-dom";
import { initializeAuth } from "@/features/auth/authSession";
import {
  selectIsAuthenticated,
  selectIsInitError,
  selectIsInitializing,
  useAuthStore,
} from "@/features/auth/authStore";

function AuthLoadingScreen() {
  return (
    <main className="grid min-h-svh place-items-center bg-linear-to-br from-indigo-50 via-surface to-indigo-100 px-4 text-indigo-950">
      <div
        className="flex items-center gap-3 rounded-2xl border border-[#e0e3da]/90 bg-surface/95 px-6 py-4 text-sm font-medium shadow-[0_12px_32px_rgba(44,53,39,0.08)]"
        role="status"
        aria-live="polite"
      >
        <span
          className="size-4 animate-spin rounded-full border-2 border-[#4b694f]/25 border-t-[#4b694f]"
          aria-hidden="true"
        />
        <span>Checking your session...</span>
      </div>
    </main>
  );
}

function AuthErrorScreen() {
  const initError = useAuthStore((state) => state.initError);

  return (
    <main className="grid min-h-svh place-items-center bg-linear-to-br from-indigo-50 via-surface to-indigo-100 px-4 text-indigo-950">
      <div
        className="w-full max-w-md rounded-[20px] border border-[#e0e3da]/90 bg-surface/95 p-6 text-center shadow-[0_24px_70px_rgba(44,53,39,0.09),0_3px_10px_rgba(44,53,39,0.03)]"
        role="alert"
      >
        <h1 className="text-lg font-semibold text-indigo-950">
          Could not verify your session
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#797d75]">
          {initError ?? "Please check your connection and try again."}
        </p>
        <button
          className="mt-5 inline-flex h-10 cursor-pointer items-center justify-center rounded-[10px] bg-[#4b694f] px-5 text-[13px] font-bold text-white transition hover:bg-[#3f5d43] focus:outline-none focus:ring-[3px] focus:ring-[#4b694f]/30"
          type="button"
          onClick={() => void initializeAuth()}
        >
          Retry
        </button>
      </div>
    </main>
  );
}

export function ProtectedRoute() {
  const location = useLocation();
  const isInitializing = useAuthStore(selectIsInitializing);
  const isInitError = useAuthStore(selectIsInitError);
  const isAuthenticated = useAuthStore(selectIsAuthenticated);

  if (isInitializing) {
    return <AuthLoadingScreen />;
  }

  if (isInitError) {
    return <AuthErrorScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export function GuestRoute() {
  const isInitializing = useAuthStore(selectIsInitializing);
  const isInitError = useAuthStore(selectIsInitError);
  const isAuthenticated = useAuthStore(selectIsAuthenticated);

  if (isInitializing) {
    return <AuthLoadingScreen />;
  }

  if (isInitError) {
    return <AuthErrorScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
