"use client";

import { useEffect, useRef, useState } from "react";

export type RevealVariant =
  | "fade-up"
  | "fade-up-sm"
  | "fade-in"
  | "scale-in"
  | "slide-left"
  | "slide-right";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  variant?: RevealVariant;
}

const HIDDEN_CLASSES: Record<RevealVariant, string> = {
  "fade-up": "opacity-0 translate-y-7",
  "fade-up-sm": "opacity-0 translate-y-4",
  "fade-in": "opacity-0",
  "scale-in": "opacity-0 translate-y-4 scale-[0.96]",
  "slide-left": "opacity-0 -translate-x-7",
  "slide-right": "opacity-0 translate-x-7",
};

export function Reveal({
  children,
  className = "",
  delay = 0,
  duration = 750,
  variant = "fade-up",
}: RevealProps) {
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

    // If user reloaded below this element and it is already above the viewport, show without flash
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
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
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
      style={{
        transitionDelay: `${delay}ms`,
        transitionDuration: `${duration}ms`,
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`min-w-0 transform-gpu transition-[opacity,transform] will-change-[opacity,transform] ${
        shown
          ? "opacity-100 translate-x-0 translate-y-0 scale-100"
          : HIDDEN_CLASSES[variant]
      } ${className}`}
    >
      {children}
    </div>
  );
}
