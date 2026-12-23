export default function ErrorPage() {
  return (
    <main className="grid min-h-svh place-items-center bg-linear-to-br from-indigo-50 via-surface to-indigo-100 px-4 text-indigo-950">
      <div
        className="w-full max-w-md rounded-[20px] border border-[#e0e3da]/90 bg-surface/95 p-8 text-center shadow-[0_24px_70px_rgba(44,53,39,0.09),0_3px_10px_rgba(44,53,39,0.03)]"
        role="alert"
      >
        <h1 className="text-lg font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#797d75]">
          The page could not be displayed. Please reload and try again.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-5 inline-flex h-10 cursor-pointer items-center justify-center rounded-[10px] bg-[#4b694f] px-5 text-[13px] font-bold text-white transition hover:bg-[#3f5d43] focus:outline-none focus:ring-[3px] focus:ring-[#4b694f]/30"
        >
          Reload page
        </button>
      </div>
    </main>
  );
}
