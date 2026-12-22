import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { logoutUser } from "@/features/auth/authSession";
import { useAuthStore } from "@/features/auth/authStore";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/Card";

export default function TodayPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    await logoutUser();
    navigate("/login", { replace: true });
  }

  return (
    <main className="grid min-h-svh place-items-center bg-linear-to-br from-[#f0f4eb] via-[#f7f8f3] to-[#eee1c9] px-4 py-6 text-[#20231f]">
      <Card className="w-full max-w-lg rounded-[20px] border-[#e0e3da]/90 bg-white/95 p-6 shadow-[0_24px_70px_rgba(44,53,39,0.09),0_3px_10px_rgba(44,53,39,0.03)]">
        <CardHeader className="gap-1">
          <p className="text-[10px] font-bold tracking-[1.65px] text-[#4b694f]">
            HABITLY
          </p>
          <CardTitle className="text-2xl font-semibold tracking-[-0.8px] text-[#20231f]">
            Welcome{user ? `, ${user.name}` : ""}.
          </CardTitle>
          <CardDescription className="text-sm text-[#797d75]">
            Your habits for today will appear here soon.
          </CardDescription>
        </CardHeader>

        <CardContent className="mt-4 space-y-4">
          {user && (
            <dl className="space-y-1.5 rounded-[12px] border border-[#e6e8e1] bg-[#f7f8f3] p-4 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="font-semibold text-[#333830]">Email</dt>
                <dd className="text-[#595e56]">{user.email}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="font-semibold text-[#333830]">Timezone</dt>
                <dd className="text-[#595e56]">{user.timezone}</dd>
              </div>
            </dl>
          )}

          <button
            className="flex h-10 w-full cursor-pointer items-center justify-center rounded-[10px] border border-[#d6dad0] bg-white px-4 text-[13px] font-semibold text-[#20231f] transition hover:bg-[#f2f4ee] focus:outline-none focus:ring-[3px] focus:ring-[#4b694f]/20 disabled:cursor-not-allowed disabled:opacity-60"
            type="button"
            onClick={() => void handleLogout()}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? "Logging out..." : "Log out"}
          </button>
        </CardContent>
      </Card>
    </main>
  );
}
