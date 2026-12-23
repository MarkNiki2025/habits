import { Outlet } from "react-router";
import { AppHeader } from "./AppHeader";

export default function MainLayout() {
  return (
    <div>
      <AppHeader />
      <main><Outlet /></main>
    </div>
  );
}