
export default function AuthLoadingScreen() {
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