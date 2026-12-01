"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { SiteSettings } from "@/types/cms";

type StatItem = SiteSettings["stats"][number];

const EDITORIAL_LABEL_OVERRIDES: Record<string, string> = {
  "on-island traveler support": "Dedicated Support",
  "unesco heritage sites covered": "UNESCO Heritage Sites",
  "curated island destinations": "Curated Destinations",
};

function formatStatLabel(label: string): string {
  const key = label.trim().toLowerCase();
  return EDITORIAL_LABEL_OVERRIDES[key] || label;
}

function parseCountableValue(
  raw: string
): { target: number; suffix: string } | null {
  const trimmed = raw.trim();
  // Never count-animate ratios like "24/7"
  if (trimmed.includes("/")) return null;
  const match = /^(\d+)([%+]*)$/.exec(trimmed);
  if (!match) return null;
  return {
    target: Number(match[1]),
    suffix: match[2] || "",
  };
}

function AnimatedStatValue({
  value,
  active,
  instant,
  delayMs,
}: {
  value: string;
  active: boolean;
  instant: boolean;
  delayMs: number;
}) {
  const parsed = useMemo(() => parseCountableValue(value), [value]);
  const target = parsed ? parsed.target : null;
  const suffix = parsed ? parsed.suffix : "";
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    if (target === null) return;
    const node = spanRef.current;
    if (!node) return;

    if (instant || completedRef.current) {
      node.textContent = value;
      return;
    }

    if (!active) {
      node.textContent = `0${suffix}`;
      return;
    }

    node.textContent = `0${suffix}`;
    let rafId: number | null = null;
    const durationMs = 1300;

    const delayTimer = window.setTimeout(() => {
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, Math.max(0, (now - start) / durationMs));
        const eased = 1 - Math.pow(1 - progress, 4);
        const current = Math.round(target * eased);
        if (spanRef.current) {
          spanRef.current.textContent =
            progress >= 1 ? value : `${current}${suffix}`;
        }
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          completedRef.current = true;
        }
      };
      rafId = window.requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      window.clearTimeout(delayTimer);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [active, delayMs, instant, suffix, target, value]);

  // Non-numeric values like "24/7" use a crisp upward text-mask reveal
  if (target === null) {
    return (
      <span className="inline-block overflow-hidden py-0.5 align-bottom">
        <span
          className="inline-block transform-gpu"
          style={{
            opacity: instant || active ? 1 : 0,
            transform:
              instant || active
                ? "translate3d(0, 0, 0)"
                : "translate3d(0, 108%, 0)",
            transition: instant
              ? "none"
              : `transform 820ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, opacity 600ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
          }}
        >
          {value}
        </span>
      </span>
    );
  }

  return (
    <span ref={spanRef}>
      {instant || completedRef.current ? value : `0${suffix}`}
    </span>
  );
}

export function EditorialStatsStrip({ stats }: { stats: StatItem[] }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);
  const [instant, setInstant] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const explicitReducedMotion =
      typeof document !== "undefined" &&
      document.documentElement.dataset.reducedMotion === "true";

    if (explicitReducedMotion || typeof IntersectionObserver === "undefined") {
      setInstant(true);
      setShown(true);
      return;
    }

    if (el.getBoundingClientRect().bottom < 0) {
      setInstant(true);
      setShown(true);
      return;
    }

    let raf1: number | null = null;
    let raf2: number | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            observer.disconnect();
            raf1 = window.requestAnimationFrame(() => {
              raf2 = window.requestAnimationFrame(() => {
                setShown(true);
              });
            });
            break;
          }
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -30px 0px" }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (raf1 !== null) window.cancelAnimationFrame(raf1);
      if (raf2 !== null) window.cancelAnimationFrame(raf2);
    };
  }, []);

  if (!stats || stats.length === 0) return null;

  const displayStats = stats.slice(0, 4);
  const isVisible = instant || shown;

  return (
    <section
      ref={sectionRef}
      aria-label="CeyGo Travels Key Figures"
      className="bg-[#073A48] py-12 text-[#F7F6F2] sm:py-14 lg:py-[58px]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <p
          className="text-center text-[11.5px] font-semibold uppercase tracking-[4px] text-[#F7F6F2]/65"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0)" : "translateY(8px)",
            transition: instant
              ? "none"
              : "opacity 600ms cubic-bezier(0.22, 1, 0.36, 1), transform 600ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          THE CEYGO PROMISE
        </p>

        {/* 2x2 on mobile, 4 equal columns in one row on md+ */}
        <div className="mt-8 grid grid-cols-2 gap-y-9 md:grid-cols-4 md:gap-y-0">
          {displayStats.map((stat, idx) => {
            const staggerMs = idx * 110;
            const showMobileDivider = idx % 2 === 1;
            const showDesktopDivider = idx > 0;

            return (
              <div
                key={stat.id}
                className="relative flex flex-col items-center justify-center px-3 text-center sm:px-6"
              >
                {/* Subtle vertical separator reveal */}
                {(showMobileDivider || showDesktopDivider) && (
                  <span
                    aria-hidden="true"
                    style={{
                      opacity: isVisible ? 1 : 0,
                      transform: isVisible
                        ? "translateY(-50%) scaleY(1)"
                        : "translateY(-50%) scaleY(0)",
                      transition: instant
                        ? "none"
                        : `opacity 700ms cubic-bezier(0.22, 1, 0.36, 1) ${
                            staggerMs + 80
                          }ms, transform 700ms cubic-bezier(0.22, 1, 0.36, 1) ${
                            staggerMs + 80
                          }ms`,
                    }}
                    className={`pointer-events-none absolute left-0 top-1/2 h-[64px] w-px origin-center bg-[#F7F6F2]/20 md:h-[72px] ${
                      showMobileDivider ? "block" : "hidden md:block"
                    }`}
                  />
                )}

                <div
                  style={{
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? "translateY(0)" : "translateY(18px)",
                    transition: instant
                      ? "none"
                      : `opacity 680ms cubic-bezier(0.22, 1, 0.36, 1) ${staggerMs}ms, transform 680ms cubic-bezier(0.22, 1, 0.36, 1) ${staggerMs}ms`,
                  }}
                >
                  <p className="text-center text-[clamp(42px,4.5vw,68px)] font-extrabold leading-none tracking-[-1px] text-[#F7F6F2] tabular-nums">
                    <AnimatedStatValue
                      value={stat.value}
                      active={isVisible}
                      instant={instant}
                      delayMs={staggerMs}
                    />
                  </p>

                  <p className="mt-3.5 text-center text-[14px] font-medium tracking-[0.2px] text-[#F7F6F2]/90 sm:text-[15px]">
                    {formatStatLabel(stat.label)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
