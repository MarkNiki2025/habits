import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { initializeAuth } from "@/features/auth/authSession";
import { GuestRoute, ProtectedRoute } from "@/features/auth/RouteGuards";
import LoginPage from "./pages/LoginPage/LoginPage";
import RegisterPage from "@/pages/RegisterPage/RegisterPage";
import TodayPage from "@/pages/TodayPage/TodayPage";
import HabitDetailPage from "@/pages/HabitDatailPage/HabitDetailPage";
import HabitsPage from "@/pages/HabitPage/HabitsPage";
import StatsPage from "@/pages/StatsPage/StatsPage";

export default function App() {
  useEffect(() => {
    void initializeAuth();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<TodayPage />} />
          <Route path="/habits" element={<HabitsPage />} />
          <Route path="/habits/:id" element={<HabitDetailPage />} />
          <Route path="/habits/new" element={<HabitsPage />} />
          <Route path="/stats" element={<StatsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
