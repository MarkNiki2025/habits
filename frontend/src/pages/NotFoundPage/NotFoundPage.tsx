import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="grid min-h-svh place-items-center bg-linear-to-br from-indigo-50 via-surface to-indigo-100 px-4 text-indigo-950">
      <div className="w-full max-w-md rounded-[20px] border border-[#e0e3da]/90 bg-surface/95 p-8 text-center shadow-[0_24px_70px_rgba(44,53,39,0.09),0_3px_10px_rgba(44,53,39,0.03)]">
        <p className="text-5xl font-bold text-[#4b694f]">404</p>
        <h1 className="mt-3 text-lg font-semibold">Page not found</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#797d75]">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex h-10 items-center justify-center rounded-[10px] bg-[#4b694f] px-5 text-[13px] font-bold text-white transition hover:bg-[#3f5d43] focus:outline-none focus:ring-[3px] focus:ring-[#4b694f]/30"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
