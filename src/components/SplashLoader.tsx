"use client";

import { useEffect, useState } from "react";

let hasShownInitialSplash = false;

interface SplashLoaderProps {
  logoUrl?: string;
  brandName?: string;
  tagline?: string;
}

export function SplashLoader({
  logoUrl = "/images/logo-tp.png",
  brandName = "CeyGo Travels",
  tagline = "Discover the Pearl of the Indian Ocean",
}: SplashLoaderProps) {
  const [phase, setPhase] = useState<"visible" | "exiting" | "gone">(() =>
    hasShownInitialSplash ? "gone" : "visible"
  );
  const [progress, setProgress] = useState(18);

  useEffect(() => {
    if (hasShownInitialSplash) {
      setPhase("gone");
      return;
    }

    const explicitReducedMotion =
      typeof document !== "undefined" &&
      document.documentElement.dataset.reducedMotion === "true";

    if (explicitReducedMotion) {
      hasShownInitialSplash = true;
      setPhase("gone");
      return;
    }

    hasShownInitialSplash = true;

    // Smoothly ramp visual progress to 100% before lifting the curtain
    const step1 = window.setTimeout(() => setProgress(62), 160);
    const step2 = window.setTimeout(() => setProgress(92), 540);
    const step3 = window.setTimeout(() => setProgress(100), 920);
    const exitTimer = window.setTimeout(() => setPhase("exiting"), 1150);
    const goneTimer = window.setTimeout(() => setPhase("gone"), 1850);

    return () => {
      window.clearTimeout(step1);
      window.clearTimeout(step2);
      window.clearTimeout(step3);
      window.clearTimeout(exitTimer);
      window.clearTimeout(goneTimer);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading ${brandName}`}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-white transition-all duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        phase === "exiting"
          ? "pointer-events-none -translate-y-full opacity-0"
          : "translate-y-0 opacity-100"
      }`}
    >
      {/* Whisper-Soft Ambient Ocean Mist Orbs */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-sky-100/70 blur-3xl animate-ceygo-pulse-glow" />
      <div className="pointer-events-none absolute -bottom-28 -right-24 h-[28rem] w-[28rem] rounded-full bg-cyan-50/90 blur-3xl animate-ceygo-pulse-glow" />

      {/* Center Orbital Emblem & Brand Logo */}
      <div
        className={`relative flex flex-col items-center px-6 text-center transition-all duration-500 ${
          phase === "exiting" ? "scale-95 opacity-0" : "scale-100 opacity-100"
        }`}
      >
        <div
          style={{ width: 224, height: 224 }}
          className="relative flex h-56 w-56 items-center justify-center sm:h-64 sm:w-64"
        >
          {/* Outer Rotating Flight Ring */}
          <svg
            width="224"
            height="224"
            viewBox="0 0 240 240"
            className="animate-ceygo-orbit absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="splashRingLight" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#003b66" stopOpacity="0.9" />
                <stop offset="50%" stopColor="#00a8f3" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#00a8f3" stopOpacity="0.95" />
              </linearGradient>
            </defs>
            <circle
              cx="120"
              cy="120"
              r="110"
              fill="none"
              stroke="url(#splashRingLight)"
              strokeWidth="2.2"
              strokeDasharray="165 55 30 35"
              strokeLinecap="round"
            />
            {/* Orbiting Plane Accent */}
            <g transform="translate(226, 114) rotate(88) scale(0.58)">
              <path
                d="M28 14L17 17L8 29L4 28L9 17L2 16L0 20L-3 19L-1 14L-3 9L0 8L2 12L9 11L4 0L8 -1L17 11L28 14Z"
                fill="#003b66"
              />
            </g>
          </svg>

          {/* Inner Counter-Rotating Dashed Halo */}
          <svg
            width="200"
            height="200"
            viewBox="0 0 240 240"
            className="animate-ceygo-orbit-reverse absolute inset-3 h-[calc(100%-24px)] w-[calc(100%-24px)] opacity-35"
            aria-hidden="true"
          >
            <circle
              cx="120"
              cy="120"
              r="98"
              fill="none"
              stroke="#0086c9"
              strokeWidth="1.2"
              strokeDasharray="4 10"
            />
          </svg>

          {/* Transparent Logo-TP.png Directly on Crisp White */}
          <div
            style={{ maxWidth: 176 }}
            className="animate-ceygo-logo-float relative z-10 flex w-40 items-center justify-center sm:w-44"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoUrl}
              alt={brandName}
              width={160}
              height={56}
              className="h-auto w-full object-contain"
            />
          </div>
        </div>

        {/* Brand Tagline & Smooth Progress Indicator */}
        <p className="mt-7 text-xs font-bold uppercase tracking-[0.26em] text-[#00335a] sm:text-sm">
          {tagline}
        </p>

        <div className="mt-5 h-1.5 w-48 overflow-hidden rounded-full bg-sky-100 sm:w-56">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#003b66] via-[#0076b3] to-[#00a8f3] transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Subtle Bottom Ocean Wave Accent */}
      <svg
        aria-hidden="true"
        width="1440"
        height="80"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 w-full opacity-15 sm:h-20"
      >
        <path
          d="M0 64 C 360 120, 720 12, 1080 68 C 1260 96, 1360 72, 1440 52 L 1440 120 L 0 120 Z"
          fill="#00a8f3"
        />
      </svg>
    </div>
  );
}
