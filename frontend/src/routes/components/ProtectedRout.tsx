import { Navigate, Outlet, useLocation } from "react-router-dom";
import {
  selectIsAuthenticated,
  selectIsInitError,
  selectIsInitializing,
  useAuthStore,
} from "@/features/auth/authStore";
import AuthLoadingScreen from "@/features/auth/components/AuthLoadingScreen";
import AuthErrorScreen  from "@/features/auth/components/AuthErrorScreen";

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
