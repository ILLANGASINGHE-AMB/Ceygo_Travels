"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/types/cms";

interface FaqAccordionProps {
  items: FaqItem[];
  variant?: "default" | "editorial";
}

export function FaqAccordion({
  items,
  variant = "default",
}: FaqAccordionProps) {
  const baseId = useId();
  const isEditorial = variant === "editorial";
  const containerRef = useRef<HTMLDivElement | null>(null);
  const refreshTimerRef = useRef<number | null>(null);

  // Editorial FAQ starts with all items collapsed by default
  const [openId, setOpenId] = useState<string | null>(
    isEditorial ? null : (items[0]?.id ?? null)
  );
  const [shown, setShown] = useState(false);
  const [instant, setInstant] = useState(false);

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  // Sequential editorial row & divider entrance observer (once per visit)
  useEffect(() => {
    if (!isEditorial) return;
    const el = containerRef.current;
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
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (raf1 !== null) window.cancelAnimationFrame(raf1);
      if (raf2 !== null) window.cancelAnimationFrame(raf2);
    };
  }, [isEditorial]);

  const handleEditorialToggle = (id: string, currentlyOpen: boolean) => {
    setOpenId(currentlyOpen ? null : id);
    // Refresh cached scroll-engine bounds once the 350ms height transition finishes
    if (refreshTimerRef.current !== null) {
      window.clearTimeout(refreshTimerRef.current);
    }
    refreshTimerRef.current = window.setTimeout(() => {
      refreshTimerRef.current = null;
      window.dispatchEvent(new CustomEvent("ceygo:layout-refresh"));
    }, 370);
  };

  if (items.length === 0) return null;

  if (isEditorial) {
    const isVisible = instant || shown;

    return (
      <div ref={containerRef} className="relative">
        {/* Top subtle divider reveal */}
        <span
          aria-hidden="true"
          className="block h-px w-full origin-left bg-[#073A48]/[0.18]"
          style={{
            transform: isVisible ? "scaleX(1)" : "scaleX(0)",
            opacity: isVisible ? 1 : 0,
            transition: instant
              ? "none"
              : "transform 720ms cubic-bezier(0.22, 1, 0.36, 1), opacity 520ms ease-out",
          }}
        />

        {items.map((item, idx) => {
          const isOpen = openId === item.id;
          const numberLabel = String(idx + 1).padStart(2, "0");
          const buttonId = `${baseId}-faq-btn-${item.id}`;
          const panelId = `${baseId}-faq-panel-${item.id}`;
          const rowDelay = idx * 85;

          return (
            <div
              key={item.id}
              className="relative"
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible
                  ? "translate3d(0, 0, 0)"
                  : "translate3d(0, 16px, 0)",
                transition: instant
                  ? "none"
                  : `opacity 620ms cubic-bezier(0.22, 1, 0.36, 1) ${rowDelay}ms, transform 620ms cubic-bezier(0.22, 1, 0.36, 1) ${rowDelay}ms`,
              }}
            >
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => handleEditorialToggle(item.id, isOpen)}
                  className="group flex w-full cursor-pointer items-center py-[24px] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F8C] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F7F6F2] sm:py-[26px]"
                >
                  {/* LEFT: Two-digit question number */}
                  <span className="w-9 shrink-0 self-start pt-[3px] text-[13.5px] font-semibold tracking-[0.5px] text-[#087F8C] sm:w-12 sm:text-[14px]">
                    {numberLabel}
                  </span>

                  {/* CENTER: Question text */}
                  <span
                    className={`min-w-0 flex-1 pr-4 text-[clamp(16px,1.4vw,19px)] font-bold leading-[1.4] tracking-[-0.01em] transition-colors duration-300 sm:pr-6 ${
                      isOpen
                        ? "text-[#087F8C]"
                        : "text-[#073A48] group-hover:text-[#087F8C]"
                    }`}
                  >
                    {item.question}
                  </span>

                  {/* RIGHT: Minimal animated plus / minus symbol */}
                  <span
                    aria-hidden="true"
                    className="relative inline-flex h-[20px] w-[20px] shrink-0 items-center justify-center text-[#087F8C]"
                  >
                    <span className="block h-[1.75px] w-[18px] rounded-full bg-current" />
                    <span
                      className={`absolute h-[18px] w-[1.75px] rounded-full bg-current transition-transform duration-300 ease-out ${
                        isOpen ? "scale-y-0 rotate-90" : "scale-y-100 rotate-0"
                      }`}
                    />
                  </span>
                </button>
              </h3>

              {/* Smooth coordinated height + opacity answer reveal aligned with question text */}
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className={`grid transition-[grid-template-rows,opacity] duration-[350ms] ease-out ${
                  isOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="pb-6 pl-9 pr-6 text-[15.5px] font-normal leading-[1.7] text-[#647477] sm:pb-7 sm:pl-12 sm:pr-10">
                    {item.answer}
                  </p>
                </div>
              </div>

              {/* Row bottom divider reveal */}
              <span
                aria-hidden="true"
                className="block h-px w-full origin-left bg-[#073A48]/[0.18]"
                style={{
                  transform: isVisible ? "scaleX(1)" : "scaleX(0)",
                  transition: instant
                    ? "none"
                    : `transform 720ms cubic-bezier(0.22, 1, 0.36, 1) ${
                        rowDelay + 60
                      }ms`,
                }}
              />
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div
            key={item.id}
            className={`overflow-hidden rounded-2xl border transition-colors ${
              isOpen
                ? "border-sky-200 bg-sky-50/40"
                : "border-slate-200 bg-white hover:border-slate-300"
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
              aria-expanded={isOpen}
            >
              <span className="text-base font-bold text-[#002b4d]">
                {item.question}
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-[#0086c9] transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-5 text-sm leading-relaxed text-slate-600">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
