"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Testimonial } from "@/types/cms";

/**
 * Generates clean 1–2 letter initials from existing guest names.
 * Examples:
 * - "Claire & Thomas H." -> "CT"
 * - "Markus & Elena W."  -> "ME"
 * - "Priya & Rohan S."   -> "PR"
 * - "Liam Carter"        -> "LC"
 */
function getGuestInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "CG";

  const coupleParts = trimmed.split(/\s*(?:&|\band\b|\+)\s*/i).filter(Boolean);
  if (coupleParts.length >= 2) {
    const first = coupleParts[0]?.match(/[A-Za-zÀ-ÖØ-öø-ÿ]/)?.[0] ?? "";
    const second = coupleParts[1]?.match(/[A-Za-zÀ-ÖØ-öø-ÿ]/)?.[0] ?? "";
    const pair = `${first}${second}`.toUpperCase();
    if (pair.length > 0) return pair;
  }

  const words = trimmed
    .split(/\s+/)
    .map((w) => w.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, ""))
    .filter(Boolean);

  if (words.length === 0) return "CG";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

/**
 * Computes shortest signed circular offset in [-floor(len/2), +ceil(len/2)]
 * from `activeIndex` to `itemIndex`.
 */
function getCircularOffset(
  itemIndex: number,
  activeIndex: number,
  length: number
): number {
  if (length <= 1) return 0;
  let diff = itemIndex - activeIndex;
  const half = length / 2;
  while (diff > half) diff -= length;
  while (diff < -half) diff += length;
  // Deterministic side placement when length === 2
  if (length === 2 && Math.abs(diff) === 1) {
    return itemIndex > activeIndex ? 1 : -1;
  }
  return diff;
}

function EditorialStar({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M10 1.8l2.42 5.08 5.58.74-4.08 3.9.99 5.56L10 14.4l-4.91 2.68.99-5.56-4.08-3.9 5.58-.74L10 1.8z" />
    </svg>
  );
}

function EditorialRating({
  rating,
  featured,
}: {
  rating: number;
  featured: boolean;
}) {
  const safeCount = Math.max(1, Math.min(5, Math.round(rating || 5)));
  return (
    <div
      aria-label={`Rated ${safeCount} out of 5 stars`}
      className={`inline-flex items-center gap-1 transition-colors duration-500 ${
        featured ? "text-[#F7F6F2]" : "text-[#087F8C]"
      }`}
    >
      {Array.from({ length: safeCount }).map((_, idx) => (
        <EditorialStar
          key={idx}
          className={featured ? "h-[14px] w-[14px]" : "h-[12.5px] w-[12.5px]"}
        />
      ))}
    </div>
  );
}

export function FloatingTestimonialGallery({
  testimonials,
}: {
  testimonials: Testimonial[];
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [prevActiveIndex, setPrevActiveIndex] = useState<number | null>(null);
  const [entered, setEntered] = useState(false);
  const [instant, setInstant] = useState(false);

  const count = testimonials.length;

  // One-time scroll entrance observer (never replays when switching slides)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const explicitReducedMotion =
      typeof document !== "undefined" &&
      document.documentElement.dataset.reducedMotion === "true";

    if (explicitReducedMotion || typeof IntersectionObserver === "undefined") {
      setInstant(true);
      setEntered(true);
      return;
    }

    if (el.getBoundingClientRect().bottom < 0) {
      setInstant(true);
      setEntered(true);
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
                setEntered(true);
              });
            });
            break;
          }
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -36px 0px" }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (raf1 !== null) window.cancelAnimationFrame(raf1);
      if (raf2 !== null) window.cancelAnimationFrame(raf2);
    };
  }, []);

  // Keep activeIndex in bounds if testimonials array ever shrinks
  useEffect(() => {
    if (count > 0 && activeIndex >= count) {
      setActiveIndex(0);
    }
  }, [activeIndex, count]);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => {
      setPrevActiveIndex(prev);
      return (prev - 1 + count) % count;
    });
  }, [count]);

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => {
      setPrevActiveIndex(prev);
      return (prev + 1) % count;
    });
  }, [count]);

  const selectIndex = useCallback(
    (idx: number) => {
      if (idx < 0 || idx >= count || idx === activeIndex) return;
      setPrevActiveIndex(activeIndex);
      setActiveIndex(idx);
    },
    [activeIndex, count]
  );

  if (count === 0) return null;

  const isReady = instant || entered;

  return (
    <div
      ref={containerRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Traveler testimonials"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          goPrev();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          goNext();
        }
      }}
      onTouchStart={(e) => {
        if (e.touches.length === 1) {
          touchStartXRef.current = e.touches[0].clientX;
          touchStartYRef.current = e.touches[0].clientY;
        }
      }}
      onTouchEnd={(e) => {
        if (
          touchStartXRef.current === null ||
          touchStartYRef.current === null ||
          e.changedTouches.length === 0 ||
          count <= 1
        ) {
          return;
        }
        const dx = e.changedTouches[0].clientX - touchStartXRef.current;
        const dy = e.changedTouches[0].clientY - touchStartYRef.current;
        touchStartXRef.current = null;
        touchStartYRef.current = null;

        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          if (dx < 0) goNext();
          else goPrev();
        }
      }}
      className="w-full select-none"
    >
      {/* =====================================================================
          Spotlight Carousel Track
          - Desktop (lg+): [ 25% Left ] [ 50% Featured Deep Ocean ] [ 25% Right ]
          - Tablet (md):   [ Peek Left ] [ 68% Featured Deep Ocean ] [ Peek Right ]
          - Mobile (<md):  [ 100% Featured Deep Ocean ] with swipe gestures
          Uses an invisible CSS Grid sizer of all featured reviews so the track
          height stays 100% stable across slides while never clipping any quote.
      ===================================================================== */}
      <div className="relative mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center overflow-hidden py-1">
        {/* Pure-CSS Height Stabilizer (locks stage height to tallest featured quote) */}
        {testimonials.map((review) => (
          <div
            key={`sizer-${review.id}`}
            aria-hidden="true"
            className="pointer-events-none invisible col-start-1 row-start-1 mx-auto my-1.5 w-full px-0 md:w-[68%] lg:w-[48%]"
          >
            <div className="rounded-[5px] p-7 sm:p-9 lg:px-10 lg:py-9">
              <div className="flex items-center justify-between">
                <span className="text-[14px]">★</span>
                <span className="text-[36px] leading-none">&ldquo;</span>
              </div>
              <p className="mt-5 text-[18.5px] font-normal leading-[1.65] sm:text-[20px] lg:text-[21px]">
                &ldquo;{review.quote}&rdquo;
              </p>
              <div className="mt-7 border-t pt-5">
                <div className="flex items-center gap-3.5">
                  <span className="h-10 w-10 shrink-0 rounded-full" />
                  <div>
                    <p className="text-[15.5px] font-bold">{review.name}</p>
                    <p className="mt-0.5 text-[13px]">
                      {review.location}
                      {review.tourName ? ` · ${review.tourName}` : ""}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Live Interactive Testimonial Cards */}
        <div
          style={{
            opacity: isReady ? 1 : 0,
            transform: isReady ? "translate3d(0, 0, 0)" : "translate3d(0, 20px, 0)",
            transition: instant
              ? "none"
              : "opacity 700ms cubic-bezier(0.22, 1, 0.36, 1) 80ms, transform 700ms cubic-bezier(0.22, 1, 0.36, 1) 80ms",
          }}
          className="relative col-start-1 row-start-1 h-full w-full"
        >
          {testimonials.map((review, idx) => {
            const offset = getCircularOffset(idx, activeIndex, count);
            const isFeatured = offset === 0;
            const isLeft = offset === -1;
            const isRight = offset === 1;
            const isFarLeft = offset <= -2;
            const isOutgoingCenter = !isFeatured && idx === prevActiveIndex;
            const sideZClass = isOutgoingCenter ? "z-20" : "z-10";
            const initials = getGuestInitials(review.name);

            // Responsive slot positioning classes:
            // Desktop: Left (-1.65%, w 27.5%, scale 0.88 -> 0%..24.2%), Center (26%, w 48%, scale 1 -> 26%..74%), Right (74.15%, w 27.5%, scale 0.88 -> 75.8%..100%)
            let slotClass = "";
            if (isFeatured) {
              slotClass =
                "left-0 w-full scale-100 opacity-100 z-30 md:left-[16%] md:w-[68%] lg:left-[26%] lg:w-[48%]";
            } else if (isLeft) {
              slotClass = `-left-[104%] w-full scale-[0.9] opacity-0 pointer-events-none ${sideZClass} md:-left-[29%] md:w-[42%] md:scale-[0.88] md:opacity-85 md:pointer-events-auto lg:-left-[1.65%] lg:w-[27.5%] lg:scale-[0.88] lg:opacity-100`;
            } else if (isRight) {
              slotClass = `left-[104%] w-full scale-[0.9] opacity-0 pointer-events-none ${sideZClass} md:left-[87%] md:w-[42%] md:scale-[0.88] md:opacity-85 md:pointer-events-auto lg:left-[74.15%] lg:w-[27.5%] lg:scale-[0.88] lg:opacity-100`;
            } else if (isFarLeft) {
              slotClass =
                "-left-[120%] w-full scale-[0.84] opacity-0 pointer-events-none z-0 md:-left-[60%] md:w-[42%] lg:-left-[32%] lg:w-[27.5%]";
            } else {
              slotClass =
                "left-[120%] w-full scale-[0.84] opacity-0 pointer-events-none z-0 md:left-[118%] md:w-[42%] lg:left-[104.5%] lg:w-[27.5%]";
            }

            return (
              <article
                key={review.id}
                aria-hidden={!isFeatured && !isLeft && !isRight}
                onClick={!isFeatured ? () => selectIndex(idx) : undefined}
                onKeyDown={
                  !isFeatured
                    ? (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          selectIndex(idx);
                        }
                      }
                    : undefined
                }
                tabIndex={isLeft || isRight ? 0 : -1}
                role={!isFeatured ? "button" : undefined}
                aria-label={
                  !isFeatured
                    ? `Read full testimonial from ${review.name} (${review.location})`
                    : undefined
                }
                style={{
                  transition: instant
                    ? "none"
                    : "left 720ms cubic-bezier(0.22, 1, 0.36, 1), width 720ms cubic-bezier(0.22, 1, 0.36, 1), transform 720ms cubic-bezier(0.22, 1, 0.36, 1), opacity 560ms cubic-bezier(0.22, 1, 0.36, 1), background-color 680ms cubic-bezier(0.22, 1, 0.36, 1), border-color 680ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                className={`absolute top-1/2 -translate-y-1/2 origin-center overflow-hidden rounded-[5px] border transform-gpu focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F8C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F6F2] ${slotClass} ${
                  isFeatured
                    ? "border-[#073A48] bg-[#073A48] text-[#F7F6F2] select-text"
                    : "cursor-pointer border-[#073A48]/20 bg-[#F7F6F2] text-[#073A48] hover:border-[#073A48]/45"
                }`}
              >
                {/* ===========================================================
                    FEATURED POSE (Center Spotlight — Deep Ocean #073A48)
                =========================================================== */}
                <div
                  aria-hidden={!isFeatured}
                  style={{
                    opacity: isFeatured ? 1 : 0,
                    transform: isFeatured
                      ? "translate3d(0, 0, 0)"
                      : "translate3d(0, 8px, 0)",
                    transition: instant
                      ? "none"
                      : isFeatured
                      ? "opacity 500ms cubic-bezier(0.22, 1, 0.36, 1) 130ms, transform 520ms cubic-bezier(0.22, 1, 0.36, 1) 130ms"
                      : "opacity 160ms ease-out, transform 160ms ease-out",
                  }}
                  className={
                    isFeatured
                      ? "relative flex flex-col justify-between p-7 sm:p-9 lg:px-10 lg:py-9"
                      : "pointer-events-none absolute inset-0 overflow-hidden p-7 opacity-0"
                  }
                >
                  <div>
                    {/* Rating + Editorial Quotation Mark */}
                    <div className="flex items-center justify-between gap-4">
                      <EditorialRating rating={review.rating} featured />
                      <span
                        aria-hidden="true"
                        className="font-serif text-[38px] leading-[0.75] text-[#F7F6F2]/35 select-none"
                      >
                        &ldquo;
                      </span>
                    </div>

                    {/* Complete Original Testimonial */}
                    <blockquote className="mt-5 text-[18.5px] font-normal leading-[1.65] tracking-[-0.005em] text-[#F7F6F2] sm:text-[20px] lg:text-[21px]">
                      &ldquo;{review.quote}&rdquo;
                    </blockquote>
                  </div>

                  {/* Subtle Horizontal Divider + Guest Identity */}
                  <div className="mt-7 border-t border-[#F7F6F2]/16 pt-5">
                    <div className="flex items-center gap-3.5">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#F7F6F2]/35 text-[12.5px] font-semibold tracking-[0.06em] text-[#F7F6F2]"
                      >
                        {initials}
                      </span>

                      <div className="min-w-0">
                        <p className="text-[15.5px] font-bold leading-snug text-[#F7F6F2]">
                          {review.name}
                        </p>
                        <p className="mt-0.5 text-[13px] font-normal leading-relaxed text-[#F7F6F2]/75">
                          <span>{review.location}</span>
                          {review.tourName && (
                            <>
                              <span
                                aria-hidden="true"
                                className="mx-2 text-[#F7F6F2]/45"
                              >
                                ·
                              </span>
                              <span className="text-[#F7F6F2]/90">
                                {review.tourName}
                              </span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ===========================================================
                    INACTIVE NEIGHBOUR POSE (Warm Ivory #F7F6F2, Excerpt)
                =========================================================== */}
                <div
                  aria-hidden={isFeatured}
                  style={{
                    opacity: !isFeatured ? 1 : 0,
                    transition: instant
                      ? "none"
                      : !isFeatured
                      ? "opacity 460ms cubic-bezier(0.22, 1, 0.36, 1) 110ms"
                      : "opacity 140ms ease-out",
                  }}
                  className={
                    !isFeatured
                      ? "relative flex flex-col justify-between p-6 lg:p-7"
                      : "pointer-events-none absolute inset-0 overflow-hidden p-6 opacity-0"
                  }
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <EditorialRating rating={review.rating} featured={false} />
                      <span
                        aria-hidden="true"
                        className="font-serif text-[28px] leading-[0.75] text-[#073A48]/25"
                      >
                        &ldquo;
                      </span>
                    </div>

                    <p className="mt-4 line-clamp-4 text-[14.5px] font-normal leading-[1.62] text-[#647477]">
                      &ldquo;{review.quote}&rdquo;
                    </p>
                  </div>

                  <div className="mt-5 border-t border-[#073A48]/12 pt-4">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#073A48]/28 text-[11.5px] font-semibold tracking-[0.06em] text-[#073A48]"
                      >
                        {initials}
                      </span>

                      <div className="min-w-0">
                        <p className="truncate text-[14.5px] font-bold leading-snug text-[#073A48]">
                          {review.name}
                        </p>
                        <p className="truncate text-[12.5px] font-normal text-[#647477]">
                          {review.location}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          Compact Carousel Navigation: Previous Arrow | Indicators | Next Arrow
      ===================================================================== */}
      {count > 1 && (
        <div
          style={{
            opacity: isReady ? 1 : 0,
            transform: isReady ? "translate3d(0, 0, 0)" : "translate3d(0, 12px, 0)",
            transition: instant
              ? "none"
              : "opacity 620ms cubic-bezier(0.22, 1, 0.36, 1) 200ms, transform 620ms cubic-bezier(0.22, 1, 0.36, 1) 200ms",
          }}
          className="mt-9 flex items-center justify-center gap-5 sm:mt-11 sm:gap-6"
        >
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous traveler story"
            className="inline-flex h-[42px] w-[42px] cursor-pointer items-center justify-center rounded-full border border-[#073A48] bg-transparent text-[#073A48] transition-colors duration-300 hover:bg-[#073A48] hover:text-[#F7F6F2] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F8C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F6F2]"
          >
            <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </button>

          <div
            role="tablist"
            aria-label="Select a traveler story"
            className="flex items-center gap-2.5"
          >
            {testimonials.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Story ${idx + 1}: ${item.name}`}
                  onClick={() => selectIndex(idx)}
                  className="group inline-flex cursor-pointer items-center py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F8C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F6F2]"
                >
                  <span
                    className={`block h-[7px] rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      active
                        ? "w-[28px] bg-[#087F8C]"
                        : "w-[7px] bg-[#073A48]/25 group-hover:bg-[#073A48]/50"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next traveler story"
            className="inline-flex h-[42px] w-[42px] cursor-pointer items-center justify-center rounded-full border border-[#073A48] bg-transparent text-[#073A48] transition-colors duration-300 hover:bg-[#073A48] hover:text-[#F7F6F2] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F8C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F6F2]"
          >
            <ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </button>
        </div>
      )}
    </div>
  );
}
