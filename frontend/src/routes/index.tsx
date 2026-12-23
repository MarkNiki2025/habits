import type { ComponentType } from "react";
import { createBrowserRouter } from "react-router";
import MainLayout from "@/components/MainLayout";
import AuthLoadingScreen from "@/features/auth/components/AuthLoadingScreen";
import ErrorPage from "@/pages/ErrorPage/ErrorPage";
import NotFoundPage from "@/pages/NotFoundPage/NotFoundPage";
import { GuestRoute } from "./components/GuestRoute";
import { ProtectedRoute } from "./components/ProtectedRoute";

const PATHS = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  HABITS: "/habits",
  HABIT_DETAIL: "/habits/:id",
  STATS: "/stats",
} as const;

function lazyPage(load: () => Promise<{ default: ComponentType }>) {
  return async () => ({ Component: (await load()).default });
}

export const router = createBrowserRouter([
  {
    errorElement: <ErrorPage />,
    HydrateFallback: AuthLoadingScreen,
    children: [
      {
        element: <GuestRoute />,
        children: [
          {
            path: PATHS.LOGIN,
            lazy: lazyPage(() => import("@/pages/LoginPage/LoginPage")),
          },
          {
            path: PATHS.REGISTER,
            lazy: lazyPage(() => import("@/pages/RegisterPage/RegisterPage")),
          },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <MainLayout />,
            children: [
              {
                path: PATHS.HOME,
                lazy: lazyPage(() => import("@/pages/TodayPage/TodayPage")),
              },
              {
                path: PATHS.HABITS,
                lazy: lazyPage(() => import("@/pages/HabitPage/HabitsPage")),
              },
              {
                path: PATHS.HABIT_DETAIL,
                lazy: lazyPage(() => import("@/pages/HabitDatailPage/HabitDetailPage")),
              },
              {
                path: PATHS.STATS,
                lazy: lazyPage(() => import("@/pages/StatsPage/StatsPage")),
              },
            ],
          },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
