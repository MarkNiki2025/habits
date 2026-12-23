import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from "@/pages/LoginPage/LoginPage";
import RegisterPage from "@/pages/RegisterPage/RegisterPage";
import TodayPage from "@/pages/TodayPage/TodayPage";
import HabitsPage from "@/pages/HabitPage/HabitsPage";
import StatsPage from "@/pages/StatsPage/StatsPage";
import { ProtectedRoute } from "./components/ProtectedRout";
import HabitDetailPage from "@/pages/HabitDatailPage/HabitDetailPage";
import MainLayout from "@/components/MainLayout";
import NotFoundPage from "@/pages/NotFoundPage/NotFoundPage";

const PATHS = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  HABITS: "/habits",
  HABIT_DETAIL: "/habits/:id",
  STATS: "/stats",
} as const;

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={PATHS.LOGIN} element={<LoginPage />} />
        <Route path={PATHS.REGISTER} element={<RegisterPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path={PATHS.HOME} element={<TodayPage />} />
            <Route path={PATHS.HABITS} element={<HabitsPage />} />
            <Route path={PATHS.HABIT_DETAIL} element={<HabitDetailPage />} />
            <Route path={PATHS.STATS} element={<StatsPage />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}