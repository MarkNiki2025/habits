import { Navigate, Outlet, useLocation } from "react-router";
import {
  selectIsAuthenticated,
  selectIsInitError,
  selectIsInitializing,
  useAuthStore,
} from "@/features/auth/authStore";

import AuthLoadingScreen from "@/features/auth/components/AuthLoadingScreen";
import AuthErrorScreen from "@/features/auth/components/AuthErrorScreen";
import { getSafeRedirectPath } from "../getSafeRedirectPath";

export function GuestRoute() {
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

  if (isAuthenticated) {
    return <Navigate to={getSafeRedirectPath(location.state)} replace />;
  }

  return <Outlet />;
}
