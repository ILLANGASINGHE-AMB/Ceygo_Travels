"use client";

import { useEffect, useRef, useState } from "react";

interface MaskTextRevealProps {
  children: React.ReactNode;
  as?: "h1" | "h2" | "h3" | "p" | "div" | "span";
  className?: string;
  wrapperClassName?: string;
  delay?: number;
  duration?: number;
}

/**
 * Editorial upward text-mask reveal:
 * Animates inner typography from translate3d(0, 108%, 0), opacity: 0
 * to translate3d(0, 0, 0), opacity: 1 inside an overflow-hidden mask wrapper
 * once per visit when scrolled into view.
 */
export function MaskTextReveal({
  children,
  as: Tag = "div",
  className = "",
  wrapperClassName = "",
  delay = 0,
  duration = 840,
}: MaskTextRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const explicitReducedMotion =
      typeof document !== "undefined" &&
      document.documentElement.dataset.reducedMotion === "true";

    if (explicitReducedMotion || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }

    if (el.getBoundingClientRect().bottom < 0) {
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
      { threshold: 0.14, rootMargin: "0px 0px -32px 0px" }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (raf1 !== null) window.cancelAnimationFrame(raf1);
      if (raf2 !== null) window.cancelAnimationFrame(raf2);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`overflow-hidden pb-2 pt-0.5 -mb-1.5 ${wrapperClassName}`}
    >
      <Tag
        className={`transform-gpu will-change-[transform,opacity] ${className}`}
        style={{
          opacity: shown ? 1 : 0,
          transform: shown
            ? "translate3d(0, 0, 0)"
            : "translate3d(0, 108%, 0)",
          transition: `transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, opacity ${Math.round(
            duration * 0.72
          )}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
        }}
      >
        {children}
      </Tag>
    </div>
  );
}
