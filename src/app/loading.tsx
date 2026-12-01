export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-white text-[#00335a]"
    >
      <div
        style={{ width: 192, height: 192 }}
        className="relative flex h-48 w-48 items-center justify-center"
      >
        <svg
          width="192"
          height="192"
          viewBox="0 0 200 200"
          className="animate-ceygo-orbit absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <circle
            cx="100"
            cy="100"
            r="90"
            fill="none"
            stroke="#00a8f3"
            strokeWidth="2.2"
            strokeDasharray="120 45 25 30"
            strokeLinecap="round"
          />
        </svg>

        <div className="animate-ceygo-logo-float flex w-36 items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-tp.png"
            alt="CeyGo Travels"
            className="h-auto w-full object-contain"
          />
        </div>
      </div>

      <p className="mt-6 text-xs font-bold uppercase tracking-[0.26em] text-[#00335a]">
        Preparing Your Journey...
      </p>

      <div className="mt-4 h-1.5 w-44 overflow-hidden rounded-full bg-sky-100">
        <div className="animate-ceygo-loader-bar h-full w-full rounded-full bg-gradient-to-r from-transparent via-[#00a8f3] to-transparent" />
      </div>
    </div>
  );
}
