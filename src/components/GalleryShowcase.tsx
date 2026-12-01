"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import type { GalleryItem } from "@/types/cms";
import { cinematicScrollEngine } from "@/lib/cinematic-scroll-engine";

const SHORT_NAME_BY_ID: Record<string, string> = {
  "gal-1": "Sigiriya",
  "gal-2": "Ella",
  "gal-3": "Yala",
  "gal-4": "Galle",
  "gal-5": "Kandy",
  "gal-6": "Mirissa",
};

function getShortDestinationName(item: GalleryItem): string {
  const byId = SHORT_NAME_BY_ID[item.id];
  if (byId) return byId;

  const lowerTitle = item.title.toLowerCase();
  const lowerImg = item.imageUrl.toLowerCase();

  if (lowerTitle.includes("sigiriya") || lowerImg.includes("sigiriya")) {
    return "Sigiriya";
  }
  if (
    lowerTitle.includes("nine arch") ||
    lowerTitle.includes("ella") ||
    lowerImg.includes("ella")
  ) {
    return "Ella";
  }
  if (lowerTitle.includes("yala") || lowerImg.includes("yala")) {
    return "Yala";
  }
  if (lowerTitle.includes("galle") || lowerImg.includes("galle")) {
    return "Galle";
  }
  if (
    lowerTitle.includes("tooth") ||
    lowerTitle.includes("kandy") ||
    lowerImg.includes("kandy")
  ) {
    return "Kandy";
  }
  if (lowerTitle.includes("mirissa") || lowerImg.includes("mirissa")) {
    return "Mirissa";
  }

  // Graceful concise fallback for any future CMS-added gallery destination
  const cleaned = item.title.split(/[—–,:|]/)[0]?.trim() || item.title;
  const words = cleaned.split(/\s+/);
  return words.length <= 2 ? cleaned : words.slice(0, 2).join(" ");
}

/**
 * Calibrated against the actual focal subjects in each photograph so key landmarks
 * remain centered in narrow compressed panels as well as expanded 3.8fr panels:
 * - sigiriya.jpg: Lion Rock citadel at 50% 44%
 * - ella-train.jpg: Nine Arch Bridge & blue highland train at 56% 58%
 * - yala-safari.jpg: Leopard head & spotted torso on granite rock at 64% 55%
 * - galle-fort.jpg: White Galle lighthouse & ramparts at 70% 44%
 * - kandy-temple.jpg: Illuminated Temple of the Tooth & lake reflection at 53% 50%
 * - mirissa-coast.jpg: Coconut Tree Hill palm headland & turquoise bay at 65% 56%
 */
function getGalleryObjectPosition(item: GalleryItem): string {
  const lower = `${item.imageUrl} ${item.title}`.toLowerCase();
  if (lower.includes("sigiriya")) return "50% 44%";
  if (lower.includes("ella") || lower.includes("nine arch")) return "56% 58%";
  if (lower.includes("yala") || lower.includes("leopard")) return "64% 55%";
  if (lower.includes("galle")) return "70% 44%";
  if (lower.includes("kandy") || lower.includes("tooth")) return "53% 50%";
  if (lower.includes("mirissa") || lower.includes("coconut")) return "65% 56%";
  return "50% 50%";
}

function isExplicitReducedMotion(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.dataset.reducedMotion === "true";
}

export function GalleryShowcase({ items }: { items: GalleryItem[] }) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const parallaxRefs = useRef<Array<HTMLElement | null>>([]);
  const panelButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const savedScrollYRef = useRef(0);
  const lastTriggerIdxRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  // Preserve original collection number (01–06+) across category filters
  const catalogIndexById = useMemo(() => {
    const map = new Map<string, string>();
    items.forEach((item, idx) => {
      map.set(item.id, String(idx + 1).padStart(2, "0"));
    });
    return map;
  }, [items]);

  const categories = useMemo(() => {
    const preferredOrder = ["Heritage", "Highlands", "Wildlife", "Beaches"];
    const present = new Set(items.map((i) => i.category));
    const ordered = preferredOrder.filter((c) => present.has(c));
    for (const item of items) {
      if (!ordered.includes(item.category)) {
        ordered.push(item.category);
      }
    }
    return ["All", ...ordered];
  }, [items]);

  const [activeCategory, setActiveCategory] = useState("All");
  const [activePanelId, setActivePanelId] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Scroll-triggered curtain reveal state (once per visit)
  const [revealed, setRevealed] = useState(false);
  const [curtainSettled, setCurtainSettled] = useState(false);
  const [instantReveal, setInstantReveal] = useState(false);
  const [filterTransitionKey, setFilterTransitionKey] = useState(0);

  const filtered = useMemo(() => {
    if (activeCategory === "All") return items;
    return items.filter((i) => i.category === activeCategory);
  }, [items, activeCategory]);

  const currentLightboxItem =
    lightboxIndex !== null ? filtered[lightboxIndex] ?? null : null;

  // Entrance vertical curtain observer (85ms stagger per panel, captions fade in after photos)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (isExplicitReducedMotion() || typeof IntersectionObserver === "undefined") {
      setInstantReveal(true);
      setRevealed(true);
      setCurtainSettled(true);
      return;
    }

    if (el.getBoundingClientRect().bottom < 0) {
      setInstantReveal(true);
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
                const maxStagger = Math.max(0, items.length - 1) * 85;
                settleTimer = window.setTimeout(() => {
                  setCurtainSettled(true);
                }, 1150 + maxStagger);
              });
            });
            break;
          }
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -36px 0px" }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (raf1 !== null) window.cancelAnimationFrame(raf1);
      if (raf2 !== null) window.cancelAnimationFrame(raf2);
      if (settleTimer !== null) window.clearTimeout(settleTimer);
    };
  }, [items.length]);

  // Single coordinated internal scroll parallax subscription (24px desktop travel)
  useEffect(() => {
    const el = stripRef.current;
    if (!el) return;

    const maxTravelPx = 24;
    return cinematicScrollEngine.subscribe(
      el,
      ({ centerProgress, intensity }) => {
        const y =
          intensity <= 0
            ? "0"
            : (centerProgress * maxTravelPx * intensity).toFixed(2);
        const transformValue = `translate3d(0, ${y}px, 0)`;
        for (const node of parallaxRefs.current) {
          if (node) {
            node.style.transform = transformValue;
          }
        }
      }
    );
  }, [filtered.length]);

  const openLightbox = useCallback((idx: number) => {
    if (typeof window !== "undefined") {
      savedScrollYRef.current = window.scrollY;
    }
    lastTriggerIdxRef.current = idx;
    setLightboxIndex(idx);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
    const triggerIdx = lastTriggerIdxRef.current;
    if (typeof window !== "undefined") {
      const targetScrollY = savedScrollYRef.current;
      window.requestAnimationFrame(() => {
        if (Math.abs(window.scrollY - targetScrollY) > 2) {
          window.scrollTo({
            top: targetScrollY,
            behavior: "instant" as ScrollBehavior,
          });
        }
        if (triggerIdx !== null) {
          panelButtonRefs.current[triggerIdx]?.focus({ preventScroll: true });
        }
      });
    }
  }, []);

  const showPrevLightbox = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + filtered.length) % filtered.length
    );
  }, [filtered.length]);

  const showNextLightbox = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % filtered.length
    );
  }, [filtered.length]);

  // Lightbox body-scroll lock, focus management, and keyboard navigation (Esc / Left / Right)
  useEffect(() => {
    if (lightboxIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "ArrowLeft" && filtered.length > 1) {
        e.preventDefault();
        showPrevLightbox();
      } else if (e.key === "ArrowRight" && filtered.length > 1) {
        e.preventDefault();
        showNextLightbox();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [closeLightbox, filtered.length, lightboxIndex, showNextLightbox, showPrevLightbox]);

  const handleCategorySelect = (category: string) => {
    if (category === activeCategory) return;
    setActivePanelId(null);
    setLightboxIndex(null);
    setActiveCategory(category);
    setFilterTransitionKey((k) => k + 1);
  };

  if (items.length === 0) return null;

  const isVisible = instantReveal || revealed;
  const canExpand = filtered.length > 1;

  return (
    <div ref={sectionRef} className="w-full">
      {/* Minimal Editorial Category Tabs with Animated Tropical Teal Underline */}
      <div
        role="tablist"
        aria-label="Filter destination photographs by category"
        className="mb-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 sm:mb-11 sm:gap-x-8"
      >
        {categories.map((cat) => {
          const selected = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => handleCategorySelect(cat)}
              className={`group relative cursor-pointer py-2 text-[13.5px] tracking-[0.04em] transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F8C] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F7F6F2] sm:text-[14.5px] ${
                selected
                  ? "font-bold text-[#073A48]"
                  : "font-medium text-[#647477] hover:text-[#073A48]"
              }`}
            >
              <span>{cat}</span>
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-center bg-[#087F8C] transition-transform duration-300 ease-out ${
                  selected
                    ? "scale-x-100"
                    : "scale-x-0 group-hover:scale-x-50"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* =====================================================================
          Single-Row Interactive Expanding Gallery (Desktop)
          & Contained Horizontal Swipe Exhibition (Mobile / Tablet)
      ===================================================================== */}
      <div
        ref={stripRef}
        key={filterTransitionKey}
        onMouseLeave={() => setActivePanelId(null)}
        className="mx-auto flex w-full max-w-[1440px] flex-nowrap gap-[10px] overflow-x-auto overscroll-x-contain pb-1 [-ms-overflow-style:none] [scrollbar-width:none] snap-x snap-mandatory lg:h-[504px] lg:overflow-hidden lg:pb-0 lg:snap-none xl:h-[516px] [&::-webkit-scrollbar]:hidden"
      >
        {filtered.map((item, idx) => {
          const shortName = getShortDestinationName(item);
          const catalogNumber =
            catalogIndexById.get(item.id) || String(idx + 1).padStart(2, "0");
          const objectPos = getGalleryObjectPosition(item);

          const isActive = canExpand && activePanelId === item.id;
          const isCompressed =
            canExpand && activePanelId !== null && activePanelId !== item.id;

          const staggerMs = curtainSettled ? idx * 55 : idx * 85;
          const captionDelayMs = curtainSettled ? 90 + idx * 45 : 340 + idx * 85;

          const curtainStyle: React.CSSProperties | undefined =
            instantReveal || (curtainSettled && filterTransitionKey === 0)
              ? undefined
              : filterTransitionKey > 0
              ? {
                  animation: `ceygoHeroFadeUp 520ms cubic-bezier(0.22, 1, 0.36, 1) ${
                    idx * 55
                  }ms both`,
                }
              : {
                  clipPath: isVisible
                    ? "inset(0% 0% 0% 0%)"
                    : "inset(100% 0% 0% 0%)",
                  transition: `clip-path 980ms cubic-bezier(0.22, 1, 0.36, 1) ${staggerMs}ms`,
                };

          return (
            /* Wrapper 1: Panel Expansion (Flexbox 1fr <-> 3.8fr on desktop, fixed swipe card on mobile/tablet) */
            <button
              key={item.id}
              ref={(el) => {
                panelButtonRefs.current[idx] = el;
              }}
              type="button"
              onMouseEnter={() => {
                if (canExpand) setActivePanelId(item.id);
              }}
              onFocus={() => {
                if (canExpand) setActivePanelId(item.id);
              }}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setActivePanelId((prev) => (prev === item.id ? null : prev));
                }
              }}
              onClick={() => openLightbox(idx)}
              aria-label={`${catalogNumber} ${shortName} — ${item.title} (${item.category}). ${item.caption}`}
              className={`group relative h-[428px] max-w-[310px] flex-[0_0_78vw] snap-start cursor-pointer overflow-hidden rounded-[3px] bg-[#073A48] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F8C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F6F2] sm:h-[456px] sm:max-w-[340px] sm:flex-[0_0_43vw] lg:h-full lg:min-w-0 lg:max-w-none ${
                instantReveal
                  ? ""
                  : "lg:transition-[flex-grow,flex-basis] lg:duration-[700ms] lg:ease-[cubic-bezier(0.22,1,0.36,1)]"
              } ${isActive ? "lg:flex-[3.8_1_0%]" : "lg:flex-[1_1_0%]"}`}
            >
              {/* Wrapper 2: Vertical Curtain Entrance Reveal */}
              <span
                className="relative block h-full w-full overflow-hidden"
                style={curtainStyle}
              >
                {/* Photograph Area — Constant height above the Deep Ocean base so images never vertically reflow */}
                <span className="absolute inset-x-0 bottom-[114px] top-0 block overflow-hidden bg-[#073A48] lg:bottom-[78px]">
                  {/* Wrapper 3: Overscanned Internal Scroll Parallax */}
                  <span
                    ref={(el) => {
                      parallaxRefs.current[idx] = el;
                    }}
                    className="absolute -inset-y-[10%] inset-x-0 block transform-gpu will-change-transform"
                  >
                    {/* Wrapper 4: Image Hover / Active Scale (1 -> 1.05) */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.altText}
                      loading="lazy"
                      decoding="async"
                      style={{
                        objectPosition: objectPos,
                        transform: isActive ? "scale(1.05)" : "scale(1)",
                        transition:
                          "transform 700ms cubic-bezier(0.22, 1, 0.36, 1)",
                      }}
                      className="h-full w-full select-none object-cover"
                    />
                  </span>

                  {/* Subtle Upper-Left Collection Number */}
                  <span
                    aria-hidden="true"
                    style={{
                      opacity: isVisible ? 1 : 0,
                      transition: instantReveal
                        ? "none"
                        : `opacity 520ms ease-out ${captionDelayMs}ms`,
                    }}
                    className="pointer-events-none absolute left-3.5 top-3.5 z-10 font-semibold tabular-nums text-[12px] tracking-[0.18em] text-[#F7F6F2] drop-shadow-[0_1px_6px_rgba(7,58,72,0.65)] lg:left-4 lg:top-4"
                  >
                    {catalogNumber}
                  </span>
                </span>

                {/* =============================================================
                    Deep Ocean (#073A48) Caption Plinth
                    - Mobile/Tablet: Fixed 114px plinth showing category, name & description
                    - Desktop Default/Compressed: 78px visible plinth (translated down 60px)
                    - Desktop Active (3.8fr): Smoothly rises 60px via GPU translate3d
                      to reveal the concise destination description with zero layout shift
                ============================================================= */}
                <span
                  style={{
                    opacity: isVisible ? 1 : 0,
                    transition: instantReveal
                      ? "none"
                      : `transform 700ms cubic-bezier(0.22, 1, 0.36, 1), padding 700ms cubic-bezier(0.22, 1, 0.36, 1), opacity 540ms cubic-bezier(0.22, 1, 0.36, 1) ${captionDelayMs}ms`,
                  }}
                  className={`absolute inset-x-0 bottom-0 z-20 flex h-[114px] flex-col justify-start bg-[#073A48] px-4 pb-3.5 pt-3 transform-gpu lg:h-[138px] lg:pt-3.5 ${
                    isActive
                      ? "lg:translate-y-0 lg:px-6"
                      : isCompressed
                      ? "lg:translate-y-[60px] lg:px-3"
                      : "lg:translate-y-[60px] lg:px-4"
                  }`}
                >
                  {/* Category Label */}
                  <span className="block truncate text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#F7F6F2]/70 lg:text-[11px]">
                    {item.category}
                  </span>

                  {/* Short Destination Name */}
                  <span
                    className={`mt-1 block truncate font-extrabold leading-[1.18] tracking-[-0.015em] text-[#F7F6F2] transition-[font-size] duration-500 ease-out ${
                      isActive
                        ? "text-[20px] lg:text-[25px]"
                        : isCompressed
                        ? "text-[19px] lg:text-[16.5px] xl:text-[17.5px]"
                        : "text-[20px] lg:text-[19px] xl:text-[20px]"
                    }`}
                  >
                    {shortName}
                  </span>

                  {/* Mobile / Tablet Concise Description (always readable without hover) */}
                  {item.caption && (
                    <span className="mt-1.5 line-clamp-2 text-[13.5px] font-normal leading-[1.45] text-[#F7F6F2]/85 lg:hidden">
                      {item.caption}
                    </span>
                  )}

                  {/* Desktop Expanded Description (revealed smoothly after panel starts expanding) */}
                  {item.caption && (
                    <span
                      style={{
                        opacity: isActive ? 1 : 0,
                        transform: isActive
                          ? "translate3d(0, 0, 0)"
                          : "translate3d(0, 10px, 0)",
                        transition: isActive
                          ? "opacity 420ms cubic-bezier(0.22, 1, 0.36, 1) 160ms, transform 460ms cubic-bezier(0.22, 1, 0.36, 1) 160ms"
                          : "opacity 170ms ease-out, transform 170ms ease-out",
                      }}
                      className="mt-2 hidden w-[300px] max-w-full line-clamp-2 text-[14.5px] font-normal leading-[1.52] text-[#F7F6F2]/90 xl:w-[390px] lg:block"
                    >
                      {item.caption}
                    </span>
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* =====================================================================
          Full-Screen Cinematic Lightbox Modal
      ===================================================================== */}
      {currentLightboxItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${currentLightboxItem.title} full-screen view`}
          onClick={closeLightbox}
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
              filtered.length <= 1
            ) {
              return;
            }
            const dx = e.changedTouches[0].clientX - touchStartXRef.current;
            const dy = e.changedTouches[0].clientY - touchStartYRef.current;
            touchStartXRef.current = null;
            touchStartYRef.current = null;

            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
              if (dx < 0) showNextLightbox();
              else showPrevLightbox();
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#073A48]/95 p-4 sm:p-6 lg:p-10"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-[1120px] flex-col overflow-hidden rounded-[4px] border border-[#F7F6F2]/15 bg-[#073A48]"
          >
            {/* Close Control */}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeLightbox}
              aria-label="Close full-screen gallery"
              className="absolute right-3.5 top-3.5 z-20 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#F7F6F2]/25 bg-[#073A48]/85 text-[#F7F6F2] transition-colors duration-200 hover:border-[#F7F6F2] hover:bg-[#087F8C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F6F2]"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Previous & Next Controls */}
            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={showPrevLightbox}
                  aria-label="Previous destination photograph"
                  className="absolute left-3.5 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#F7F6F2]/25 bg-[#073A48]/85 text-[#F7F6F2] transition-colors duration-200 hover:border-[#F7F6F2] hover:bg-[#087F8C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F6F2]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={showNextLightbox}
                  aria-label="Next destination photograph"
                  className="absolute right-3.5 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#F7F6F2]/25 bg-[#073A48]/85 text-[#F7F6F2] transition-colors duration-200 hover:border-[#F7F6F2] hover:bg-[#087F8C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F6F2]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            {/* Full-Size Photograph */}
            <div className="relative flex min-h-[260px] flex-1 items-center justify-center overflow-hidden bg-black/45">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentLightboxItem.imageUrl}
                alt={currentLightboxItem.altText}
                className="max-h-[72vh] w-full select-none object-contain"
              />
            </div>

            {/* Original Full Title, Category & Complete Description */}
            <div className="flex flex-col justify-between gap-3 border-t border-[#F7F6F2]/15 bg-[#073A48] px-5 py-4 text-[#F7F6F2] sm:flex-row sm:items-center sm:px-7 sm:py-5">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F6F2]/70">
                  {catalogIndexById.get(currentLightboxItem.id) ||
                    String(lightboxIndex + 1).padStart(2, "0")}{" "}
                  · {currentLightboxItem.category}
                </p>
                <h3 className="mt-1 text-[18px] font-extrabold leading-snug tracking-[-0.01em] text-[#F7F6F2] sm:text-[21px]">
                  {currentLightboxItem.title}
                </h3>
                {currentLightboxItem.caption && (
                  <p className="mt-1 text-[14px] leading-relaxed text-[#F7F6F2]/85 sm:text-[14.5px]">
                    {currentLightboxItem.caption}
                  </p>
                )}
              </div>

              <span className="shrink-0 self-start text-[12px] font-semibold tracking-[0.16em] text-[#F7F6F2]/75 tabular-nums sm:self-center">
                {String(lightboxIndex + 1).padStart(2, "0")} /{" "}
                {String(filtered.length).padStart(2, "0")}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
