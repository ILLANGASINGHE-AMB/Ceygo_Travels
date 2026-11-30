"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";

const COOKIE_KEY = "ceygo_cookie_consent_v1";

export function CookieBanner({
  message = "We use essential cookies to keep forms and navigation working smoothly, plus optional analytics to improve our Sri Lanka travel guides.",
  essentialLabel = "Essential Only",
  acceptLabel = "Accept All",
}: {
  message?: string;
  essentialLabel?: string;
  acceptLabel?: string;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COOKIE_KEY);
      if (!saved) setVisible(true);
    } catch {
      // ignore storage restrictions
    }
  }, []);

  const choose = (choice: "all" | "essential") => {
    try {
      localStorage.setItem(
        COOKIE_KEY,
        JSON.stringify({ choice, savedAt: new Date().toISOString() })
      );
    } catch {
      // ignore
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-3 left-3 right-3 z-40 mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-2xl backdrop-blur-md sm:bottom-4 sm:left-4 sm:right-4 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:px-6">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 shrink-0 rounded-xl bg-sky-50 p-2 text-[#006c96]">
          <Cookie className="h-4 w-4 sm:h-5 sm:w-5" />
        </div>
        <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
          {message} Read our{" "}
          <Link
            href="/cookie-policy"
            className="font-semibold text-[#006c96] underline underline-offset-2"
          >
            Cookie Policy
          </Link>
          .
        </p>
      </div>
      <div className="mt-3 flex shrink-0 flex-wrap items-center justify-end gap-2 sm:mt-0">
        <button
          type="button"
          onClick={() => choose("essential")}
          className="rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          {essentialLabel}
        </button>
        <button
          type="button"
          onClick={() => choose("all")}
          className="rounded-full bg-[#003e6b] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#005791]"
        >
          {acceptLabel}
        </button>
      </div>
    </div>
  );
}
