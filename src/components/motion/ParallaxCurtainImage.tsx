"use client";

import { useEffect, useRef, useState } from "react";
import { cinematicScrollEngine } from "@/lib/cinematic-scroll-engine";

interface ParallaxCurtainImageProps {
  src: string;
  alt: string;
  objectPosition?: string;
  containerClassName?: string;
  revealDelayMs?: number;
  maxTravelPx?: number;
}

/**
 * Stationary overflow-hidden frame with four isolated transform/clip layers:
 * 1. Outer curtain layer: upward vertical clip-path reveal (1080ms, cleared after completion).
 * 2. Curtain scale-settle layer: subtle scale(1.12 -> 1.0) as the curtain opens.
 * 3. Middle parallax layer: overscanned (-inset-y-[15%]) vertical scroll translation via CinematicScrollEngine.
 * 4. Inner <img> layer: preserves group-hover:scale-[1.04] with zero transform conflict.
 */
export function ParallaxCurtainImage({
  src,
  alt,
  objectPosition = "50% 50%",
  containerClassName = "",
  revealDelayMs = 0,
  maxTravelPx = 42,
}: ParallaxCurtainImageProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);

  const [revealed, setRevealed] = useState(false);
  const [curtainSettled, setCurtainSettled] = useState(false);

  // Curtain entrance observer (once per visit when scrolled into view)
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;

    const explicitReducedMotion =
      typeof document !== "undefined" &&
      document.documentElement.dataset.reducedMotion === "true";

    if (explicitReducedMotion || typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      setCurtainSettled(true);
      return;
    }

    if (el.getBoundingClientRect().bottom < 0) {
      setRevealed(true);
      setCurtainSettled(true);
      return;
    }

    let raf1: number | null = null;
    let raf2: number | null = null;
    let settleTimer: number | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            observer.disconnect();
            raf1 = window.requestAnimationFrame(() => {
              raf2 = window.requestAnimationFrame(() => {
                setRevealed(true);
                settleTimer = window.setTimeout(() => {
                  setCurtainSettled(true);
                }, 1300 + revealDelayMs);
              });
            });
            break;
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (raf1 !== null) window.cancelAnimationFrame(raf1);
      if (raf2 !== null) window.cancelAnimationFrame(raf2);
      if (settleTimer !== null) window.clearTimeout(settleTimer);
    };
  }, [revealDelayMs]);

  // Coordinated internal scroll parallax (desktop 100%, tablet 62%, mobile 40%)
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;

    return cinematicScrollEngine.subscribe(
      el,
      ({ centerProgress, intensity }) => {
        const inner = parallaxRef.current;
        if (!inner) return;
        if (intensity <= 0) {
          inner.style.transform = "translate3d(0, 0, 0)";
          return;
        }
        const y = (centerProgress * maxTravelPx * intensity).toFixed(2);
        inner.style.transform = `translate3d(0, ${y}px, 0)`;
      }
    );
  }, [maxTravelPx]);

  const curtainStyle: React.CSSProperties | undefined = curtainSettled
    ? undefined
    : {
        clipPath: revealed
          ? "inset(0% 0% 0% 0%)"
          : "inset(100% 0% 0% 0%)",
        transition: `clip-path 1080ms cubic-bezier(0.22, 1, 0.36, 1) ${revealDelayMs}ms`,
      };

  const settleStyle: React.CSSProperties | undefined = curtainSettled
    ? undefined
    : {
        transform: revealed ? "scale(1)" : "scale(1.12)",
        transition: `transform 1260ms cubic-bezier(0.22, 1, 0.36, 1) ${revealDelayMs}ms`,
      };

  return (
    <div
      ref={frameRef}
      className={`relative w-full overflow-hidden rounded-[8px] bg-[#EAE8E1] ${containerClassName}`}
    >
      {/* Layer 1: Vertical Curtain Reveal */}
      <div className="relative h-full w-full" style={curtainStyle}>
        {/* Layer 2: Curtain Entrance Scale Settle */}
        <div
          className="relative h-full w-full transform-gpu"
          style={settleStyle}
        >
          {/* Layer 3: Overscanned Internal Scroll Parallax */}
          <div
            ref={parallaxRef}
            className="absolute -inset-y-[15%] inset-x-0 transform-gpu will-change-transform"
          >
            {/* Layer 4: Hover Zoom Image */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={alt}
              loading="lazy"
              decoding="async"
              style={{ objectPosition }}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
