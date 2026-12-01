"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import { ChevronsDown } from "lucide-react";

export interface BrandRevealHandle {
  getHeadingElement: () => HTMLHeadingElement | null;
  getBaselineProbeElement: () => HTMLSpanElement | null;
  setWordmarkOpacity: (opacity: number) => void;
  /** Scroll-linked exit once BRAND_IDLE is active (progress in [0, 1]) */
  applyScrollExit: (progress: number, intensity: number) => void;
}

interface BrandRevealProps {
  contentVisible: boolean;
  solidBlackBackdrop: boolean;
  interactive: boolean;
  onScrollToContent: () => void;
}

export const BrandReveal = forwardRef<BrandRevealHandle, BrandRevealProps>(
  function BrandReveal(
    { contentVisible, solidBlackBackdrop, interactive, onScrollToContent },
    ref
  ) {
    const headingRef = useRef<HTMLHeadingElement | null>(null);
    const baselineProbeRef = useRef<HTMLSpanElement | null>(null);
    const brandExitWrapRef = useRef<HTMLDivElement | null>(null);
    const captionExitWrapRef = useRef<HTMLDivElement | null>(null);
    const descExitWrapRef = useRef<HTMLDivElement | null>(null);
    const wordmarkOpacityRef = useRef(0);

    useImperativeHandle(
      ref,
      () => ({
        getHeadingElement: () => headingRef.current,
        getBaselineProbeElement: () => baselineProbeRef.current,
        setWordmarkOpacity: (opacity: number) => {
          const clamped = Math.min(1, Math.max(0, opacity));
          wordmarkOpacityRef.current = clamped;
          if (headingRef.current) {
            headingRef.current.style.opacity = String(clamped);
          }
        },
        applyScrollExit: (progress: number, intensity: number) => {
          const p = Math.min(1, Math.max(0, progress));
          if (p <= 0.001 || intensity <= 0) {
            if (brandExitWrapRef.current) {
              brandExitWrapRef.current.style.transform = "translate3d(0, 0, 0) scale(1)";
              brandExitWrapRef.current.style.opacity = "1";
            }
            if (captionExitWrapRef.current) {
              captionExitWrapRef.current.style.transform = "translate3d(0, 0, 0)";
              captionExitWrapRef.current.style.opacity = "1";
            }
            if (descExitWrapRef.current) {
              descExitWrapRef.current.style.transform = "translate3d(0, 0, 0)";
              descExitWrapRef.current.style.opacity = "1";
            }
            return;
          }

          if (brandExitWrapRef.current) {
            const y = (-46 * p * intensity).toFixed(2);
            const s = (1 - 0.055 * p * intensity).toFixed(4);
            const o = Math.max(0, 1 - p * 1.05).toFixed(3);
            brandExitWrapRef.current.style.transform = `translate3d(0, ${y}px, 0) scale(${s})`;
            brandExitWrapRef.current.style.opacity = o;
          }

          if (captionExitWrapRef.current) {
            const y = (-30 * p * intensity).toFixed(2);
            const o = Math.max(0, 1 - p * 1.2).toFixed(3);
            captionExitWrapRef.current.style.transform = `translate3d(0, ${y}px, 0)`;
            captionExitWrapRef.current.style.opacity = o;
          }

          if (descExitWrapRef.current) {
            const y = (-18 * p * intensity).toFixed(2);
            const o = Math.max(0, 1 - p * 1.35).toFixed(3);
            descExitWrapRef.current.style.transform = `translate3d(0, ${y}px, 0)`;
            descExitWrapRef.current.style.opacity = o;
          }
        },
      }),
      []
    );

    return (
      <div
        className={`absolute inset-0 z-30 flex flex-col items-center justify-center px-[24px] pb-6 pt-[68px] text-center sm:px-8 sm:pt-[74px] ${
          solidBlackBackdrop ? "bg-black" : "bg-transparent"
        } ${interactive ? "pointer-events-auto" : "pointer-events-none"}`}
      >
        {/* Unified Responsive Content Group: Brand Name + Caption + Description + Scroll Cue */}
        <div className="flex w-full max-w-[820px] flex-col items-center">
          {/* 1. Dominant CeyGo Brand Name */}
          <div ref={brandExitWrapRef} className="transform-gpu">
            <h2
              ref={headingRef}
              style={{
                opacity: wordmarkOpacityRef.current,
                WebkitTextStroke: "0.018em currentColor",
                paintOrder: "stroke fill",
              }}
              className="select-none text-center text-[clamp(64px,22vw,110px)] font-extrabold leading-none tracking-[-0.04em] text-white md:text-[clamp(112px,15vw,210px)] md:tracking-[-0.03em]"
            >
              <span>CeyGo</span>
              <span
                ref={baselineProbeRef}
                aria-hidden="true"
                className="inline-block h-0 w-0 align-baseline"
              />
            </h2>
          </div>

          {/* 2. Main Caption (slightly different scroll depth) */}
          <div
            ref={captionExitWrapRef}
            className="mt-[16px] flex justify-center transform-gpu md:mt-6"
          >
            <p
              className="max-w-[340px] text-center text-[clamp(19px,5vw,24px)] font-bold leading-[1.3] tracking-[-0.01em] text-white [text-wrap:balance] sm:max-w-[540px] md:max-w-[720px] md:text-[clamp(22px,2.2vw,32px)] md:leading-[1.25]"
              style={{
                opacity: contentVisible ? 1 : 0,
                transform: contentVisible ? "translateY(0)" : "translateY(12px)",
                transition: contentVisible
                  ? "opacity 500ms cubic-bezier(0.22, 1, 0.36, 1), transform 500ms cubic-bezier(0.22, 1, 0.36, 1)"
                  : "opacity 240ms ease-out, transform 240ms ease-out",
              }}
            >
              Your Trusted Partner in Every Adventure.
            </p>
          </div>

          {/* 3. Supporting Description + 4. Double-Chevron Scroll Indicator */}
          <div
            ref={descExitWrapRef}
            className="mt-[14px] flex flex-col items-center transform-gpu md:mt-4"
          >
            <p
              className="max-w-[340px] text-center text-[clamp(14px,3.8vw,16px)] font-normal leading-[1.65] text-white/85 sm:max-w-[560px] sm:font-medium md:max-w-[750px] md:text-[clamp(15px,1.3vw,19px)]"
              style={{
                opacity: contentVisible ? 1 : 0,
                transform: contentVisible ? "translateY(0)" : "translateY(12px)",
                transition: contentVisible
                  ? "opacity 500ms cubic-bezier(0.22, 1, 0.36, 1) 260ms, transform 500ms cubic-bezier(0.22, 1, 0.36, 1) 260ms"
                  : "opacity 220ms ease-out, transform 220ms ease-out",
              }}
            >
              From the first moment of planning to your final destination, CeyGo
              Travels is dedicated to creating seamless, personalized, and
              memorable travel experiences.
            </p>

            <button
              type="button"
              onClick={onScrollToContent}
              tabIndex={interactive ? 0 : -1}
              aria-label="Scroll to travel experiences"
              className="mt-[30px] inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-white/85 transition-colors duration-200 hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/75 md:mt-9"
              style={{
                opacity: contentVisible ? 1 : 0,
                transform: contentVisible ? "translateY(0)" : "translateY(10px)",
                transition: contentVisible
                  ? "opacity 450ms cubic-bezier(0.22, 1, 0.36, 1) 520ms, transform 450ms cubic-bezier(0.22, 1, 0.36, 1) 520ms"
                  : "opacity 180ms ease-out, transform 180ms ease-out",
              }}
            >
              <ChevronsDown
                className="animate-ceygo-scroll-cue h-6 w-6"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    );
  }
);
