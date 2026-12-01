"use client";

import { useEffect, useRef, useState } from "react";
import { InquiryForm } from "@/components/InquiryForm";

export function BespokeInquirySection() {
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
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (raf1 !== null) window.cancelAnimationFrame(raf1);
      if (raf2 !== null) window.cancelAnimationFrame(raf2);
    };
  }, []);

  const isVisible = instant || shown;

  return (
    <section
      id="inquiry"
      ref={sectionRef}
      className="bg-[#F7F6F2] px-5 py-[52px] sm:px-8 sm:py-16 lg:pb-[80px] lg:pt-[88px]"
    >
      <div className="mx-auto w-full max-w-[1200px]">
        {/* Editorial Section Header */}
        <div className="mx-auto flex flex-col items-center text-center">
          {/* Stage 1: Eyebrow with short horizontal Tropical Teal lines */}
          <div
            className="flex items-center justify-center gap-3.5"
            style={{
              opacity: isVisible ? 1 : 0,
              transform: isVisible ? "translateY(0)" : "translateY(8px)",
              transition: instant
                ? "none"
                : "opacity 520ms cubic-bezier(0.22, 1, 0.36, 1), transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <span
              aria-hidden="true"
              className="h-px w-[28px] bg-[#087F8C]/60"
            />
            <p className="text-[11.5px] font-semibold uppercase tracking-[3.8px] text-[#087F8C]">
              BESPOKE TRAVEL
            </p>
            <span
              aria-hidden="true"
              className="h-px w-[28px] bg-[#087F8C]/60"
            />
          </div>

          {/* Stage 2: Main Heading — upward editorial text-mask reveal */}
          <div className="mt-[16px] -mb-1.5 overflow-hidden pb-2 pt-0.5">
            <h2
              className="transform-gpu text-center text-[clamp(30px,4vw,58px)] font-extrabold leading-[1.12] tracking-[-0.02em] text-[#073A48] [text-wrap:balance]"
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible
                  ? "translate3d(0, 0, 0)"
                  : "translate3d(0, 108%, 0)",
                transition: instant
                  ? "none"
                  : "transform 840ms cubic-bezier(0.22, 1, 0.36, 1) 80ms, opacity 600ms cubic-bezier(0.22, 1, 0.36, 1) 80ms",
              }}
            >
              Let&apos;s Make It Unforgettable.
            </h2>
          </div>

          {/* Stage 3: Supporting Description */}
          <p
            className="mt-[16px] max-w-[600px] text-center text-[clamp(15px,1.2vw,18px)] font-normal leading-[1.6] text-[#647477]"
            style={{
              opacity: isVisible ? 1 : 0,
              transform: isVisible ? "translateY(0)" : "translateY(10px)",
              transition: instant
                ? "none"
                : "opacity 560ms cubic-bezier(0.22, 1, 0.36, 1) 160ms, transform 560ms cubic-bezier(0.22, 1, 0.36, 1) 160ms",
            }}
          >
            Tell us about your ideal journey. We&apos;ll make it yours.
          </p>
        </div>

        {/* Centered Bespoke Form Container (max 900px, zero card wrappers) */}
        <div className="mx-auto mt-10 w-full max-w-[900px] sm:mt-11 lg:mt-[52px]">
          <InquiryForm variant="editorial" entranceReady={isVisible} />
        </div>
      </div>
    </section>
  );
}
