"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, Globe } from "lucide-react";
import {
  HeroSlideshow,
  type HeroSlideshowHandle,
} from "@/components/HeroSlideshow";
import {
  BrandTextMask,
  type BrandTextMaskHandle,
} from "@/components/transitions/BrandTextMask";
import {
  BrandReveal,
  type BrandRevealHandle,
} from "@/components/transitions/BrandReveal";
import type { TransitionState } from "@/components/transitions/types";
import { cinematicScrollEngine } from "@/lib/cinematic-scroll-engine";
import {
  introLoaderController,
  type IntroStage,
} from "@/lib/intro-loader-controller";

interface SocialLinkItem {
  platform: string;
  url: string;
}

interface HeroSectionProps {
  heroHeadline: string;
  standardSocials: SocialLinkItem[];
  whatsappUrl: string;
}

/** Exact solver for cubic-bezier(x1, y1, x2, y2) */
function createCubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const sampleDerivX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;

  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(t) - x;
      if (Math.abs(err) < 1e-6) break;
      const d = sampleDerivX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    if (t < 0 || t > 1) {
      let lo = 0;
      let hi = 1;
      t = x;
      for (let i = 0; i < 10; i++) {
        const val = sampleX(t);
        if (Math.abs(val - x) < 1e-6) break;
        if (x > val) lo = t;
        else hi = t;
        t = (lo + hi) * 0.5;
      }
    }
    return sampleY(t);
  };
}

const easeCinematic = createCubicBezier(0.22, 1, 0.36, 1);
const easeOutQuad = (t: number) => 1 - (1 - t) * (1 - t);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function WhatsAppOfficialIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.26.59 4.46 1.71 6.4L3.1 28.8l6.58-1.72a12.74 12.74 0 0 0 6.32 1.67h.01c7.06 0 12.8-5.74 12.8-12.8 0-3.42-1.33-6.64-3.75-9.05A12.72 12.72 0 0 0 16.004 3.2Zm0 23.38h-.01a10.6 10.6 0 0 1-5.41-1.48l-.39-.23-3.9 1.02 1.04-3.8-.25-.4a10.56 10.56 0 0 1-1.63-5.69c0-5.84 4.75-10.59 10.6-10.59 2.83 0 5.49 1.1 7.49 3.1a10.52 10.52 0 0 1 3.1 7.49c0 5.84-4.76 10.58-10.64 10.58Zm5.81-7.92c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.72.16-.21.32-.82 1.03-1.01 1.24-.18.21-.37.24-.69.08-.32-.16-1.34-.49-2.55-1.57-.94-.84-1.58-1.88-1.77-2.2-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.68.77.24 1.46.21 2.01.13.61-.09 1.88-.77 2.15-1.51.27-.74.27-1.38.19-1.51-.08-.13-.29-.21-.61-.37Z" />
    </svg>
  );
}

function HeroSocialIcon({ platform }: { platform: string }) {
  const key = platform.trim().toLowerCase();
  if (key.includes("facebook")) {
    return (
      <svg
        className="h-[19px] w-[19px]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    );
  }
  if (key.includes("instagram")) {
    return (
      <svg
        className="h-[19px] w-[19px]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    );
  }
  return <Globe className="h-[19px] w-[19px]" aria-hidden="true" />;
}

export function HeroSection({
  heroHeadline,
  standardSocials,
  whatsappUrl,
}: HeroSectionProps) {
  const [transitionState, setTransitionState] =
    useState<TransitionState>("HOME_IDLE");
  const [heroEntranceKey, setHeroEntranceKey] = useState(0);
  const [introStage, setIntroStage] = useState<IntroStage>(() =>
    introLoaderController.getStage()
  );

  const sectionRef = useRef<HTMLElement | null>(null);
  const bgParallaxRef = useRef<HTMLDivElement | null>(null);
  const bgIntroScaleRef = useRef<HTMLDivElement | null>(null);
  const fgParallaxRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<TransitionState>("HOME_IDLE");
  const slideshowRef = useRef<HeroSlideshowHandle | null>(null);
  const maskRef = useRef<BrandTextMaskHandle | null>(null);
  const brandRevealRef = useRef<BrandRevealHandle | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const runTokenRef = useRef(0);
  const slideBeforeRevealRef = useRef<string | null>(null);

  const resetHeroParallaxTransforms = useCallback(() => {
    if (bgParallaxRef.current) {
      bgParallaxRef.current.style.transform = "translate3d(0, 0, 0)";
    }
    if (fgParallaxRef.current) {
      fgParallaxRef.current.style.transform = "translate3d(0, 0, 0)";
      fgParallaxRef.current.style.opacity = "1";
    }
    brandRevealRef.current?.applyScrollExit(0, 0);
  }, []);

  const measureBrandHeading = useCallback(
    () => ({
      heading: brandRevealRef.current?.getHeadingElement() ?? null,
      baselineProbe: brandRevealRef.current?.getBaselineProbeElement() ?? null,
    }),
    []
  );

  // Track live progress values so returnToHome() can reverse smoothly from ANY point
  const zoomProgressRef = useRef(0);
  const whiteFillProgressRef = useRef(0);
  const stateEnteredAtRef = useRef(0);
  const lastScrolledBelowTopRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);

  const updateState = useCallback((next: TransitionState) => {
    stateRef.current = next;
    stateEnteredAtRef.current = performance.now();
    setTransitionState(next);
  }, []);

  const cancelActiveAnimation = useCallback(() => {
    runTokenRef.current += 1;
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  /**
   * Runs a single rAF tween over `durationMs`, resolving `true` on natural completion
   * or `false` immediately if superseded/cancelled by `cancelActiveAnimation()`.
   */
  const animateTween = useCallback(
    (
      token: number,
      durationMs: number,
      onUpdate: (rawProgress: number) => void
    ): Promise<boolean> => {
      return new Promise((resolve) => {
        if (runTokenRef.current !== token) {
          resolve(false);
          return;
        }
        if (durationMs <= 0) {
          onUpdate(1);
          resolve(true);
          return;
        }
        const start = performance.now();
        const step = (now: number) => {
          if (runTokenRef.current !== token) {
            resolve(false);
            return;
          }
          const raw = Math.min(1, Math.max(0, (now - start) / durationMs));
          onUpdate(raw);
          if (raw < 1) {
            rafIdRef.current = window.requestAnimationFrame(step);
          } else {
            rafIdRef.current = null;
            resolve(true);
          }
        };
        rafIdRef.current = window.requestAnimationFrame(step);
      });
    },
    []
  );

  /**
   * Forward transition:
   * 0.0s – 0.4s: HERO_EXIT (foreground fades out, background stays visible & frozen)
   * 0.4s – 2.6s: MASK_ZOOM_OUT (oversized CeyGo SVG text-mask zooms out to scale 1)
   * 2.6s – 3.0s: Hold image-filled CeyGo wordmark
   * 3.0s – 3.5s: BRAND_FILL_TRANSITION (letters transition to solid pure white, nav restores)
   * 3.5s – 4.6s: BRAND_CONTENT_REVEAL (caption -> description -> double-chevron)
   * 4.6s+:       BRAND_IDLE (scrolling unlocked)
   */
  const startBrandTransition = useCallback(
    async (fromHistoryPop = false) => {
      if (stateRef.current !== "HOME_IDLE") return;

      cancelActiveAnimation();
      const token = runTokenRef.current;
      slideBeforeRevealRef.current =
        slideshowRef.current?.getCurrentSlide()?.id ?? null;

      if (window.scrollY > 4) {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }
      resetHeroParallaxTransforms();

      if (!fromHistoryPop && typeof window !== "undefined") {
        window.history.pushState({ ceygoView: "brand" }, "", window.location.pathname);
      }

      document.body.style.overflow = "hidden";
      document.documentElement.dataset.ceygoNavHidden = "true";
      delete document.documentElement.dataset.ceygoNavDark;

      // Measure solid glyph interior from the live Flexbox heading before showing mask
      const mask = maskRef.current;
      brandRevealRef.current?.setWordmarkOpacity(0);
      if (mask) {
        await mask.prepare();
        if (runTokenRef.current !== token) return;
        zoomProgressRef.current = 0;
        whiteFillProgressRef.current = 0;
        mask.setZoomProgress(0);
        mask.setWhiteFillOpacity(0);
        mask.setMaskLayerOpacity(0);
      }

      // Stage 1: HERO_EXIT (400ms)
      updateState("HERO_EXIT");
      const exited = await animateTween(token, 400, () => {});
      if (!exited) return;

      // Stage 2: MASK_ZOOM_OUT (2200ms zoom + 400ms hold of image-filled CeyGo)
      updateState("MASK_ZOOM_OUT");
      mask?.setMaskLayerOpacity(1);

      const zoomedOut = await animateTween(token, 2200, (raw) => {
        const eased = easeCinematic(raw);
        zoomProgressRef.current = eased;
        mask?.setZoomProgress(eased);
      });
      if (!zoomedOut) return;

      // Hold complete image-filled "CeyGo" wordmark for 400ms (2.6s - 3.0s)
      const held = await animateTween(token, 400, () => {});
      if (!held) return;

      // Stage 3: BRAND_FILL_TRANSITION (500ms: image-filled letters -> solid white, restore nav)
      delete document.documentElement.dataset.ceygoNavHidden;
      document.documentElement.dataset.ceygoNavDark = "true";
      updateState("BRAND_FILL_TRANSITION");

      const filled = await animateTween(token, 500, (raw) => {
        const eased = easeOutQuad(raw);
        whiteFillProgressRef.current = eased;
        mask?.setWhiteFillOpacity(eased);
      });
      if (!filled) return;

      // Seamlessly hand off to the unified Flexbox heading so dynamic mobile viewport changes stay locked
      brandRevealRef.current?.setWordmarkOpacity(1);
      mask?.setWhiteFillOpacity(0);
      mask?.setMaskLayerOpacity(0);

      // Speculatively preload the next shuffled destination while the screen is opaque black
      void slideshowRef.current?.preloadUpcoming();

      // Stage 4: BRAND_CONTENT_REVEAL (1100ms sequential reveal of caption, description, chevron)
      updateState("BRAND_CONTENT_REVEAL");
      const revealed = await animateTween(token, 1100, () => {});
      if (!revealed) return;

      // Stage 5: BRAND_IDLE (unlock scroll)
      document.body.style.overflow = "";
      updateState("BRAND_IDLE");
    },
    [animateTween, cancelActiveAnimation, resetHeroParallaxTransforms, updateState]
  );

  /**
   * Reversible return-to-home operation:
   * Triggered by clicking Home, clicking the CeyGo logo, or Browser Back.
   */
  const returnToHome = useCallback(
    async (fromHistoryPop = false) => {
      const current = stateRef.current;
      if (current === "RETURNING_HOME") {
        return;
      }

      // Clicking Home or Logo while already on the landing hero triggers a smooth fresh scene crossfade
      if (current === "HOME_IDLE") {
        if (window.scrollY > 0) {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        void slideshowRef.current?.triggerManualAdvance();
        return;
      }

      cancelActiveAnimation();
      const token = runTokenRef.current;

      if (window.scrollY > 0) {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }
      resetHeroParallaxTransforms();

      if (
        !fromHistoryPop &&
        typeof window !== "undefined" &&
        window.history.state?.ceygoView === "brand"
      ) {
        window.history.replaceState({ ceygoView: "home" }, "", window.location.pathname);
      }

      document.body.style.overflow = "hidden";

      const mask = maskRef.current;
      const startWhite = whiteFillProgressRef.current;
      const startZoom = zoomProgressRef.current;
      const swappedWhileOpaque = startWhite >= 0.95;

      // Re-sync SVG mask coordinates with current Flexbox heading (handles mobile URL bar resizes)
      if (mask) {
        await mask.prepare();
        if (runTokenRef.current !== token) return;
      }

      // While opaque black + white "CeyGo" covers the screen, swap to a fresh preloaded slide underneath
      if (swappedWhileOpaque && slideshowRef.current) {
        await slideshowRef.current.swapWhileHiddenForReturn(
          slideBeforeRevealRef.current
        );
        if (runTokenRef.current !== token) return;
      }

      // Hand wordmark back from Flexbox heading to pixel-aligned SVG mask before dropping black backdrop
      if (mask) {
        mask.setZoomProgress(startZoom);
        mask.setWhiteFillOpacity(startWhite);
        mask.setMaskLayerOpacity(startZoom > 0.001 || startWhite > 0.001 ? 1 : 0);
      }
      brandRevealRef.current?.setWordmarkOpacity(0);
      updateState("RETURNING_HOME");

      // Step A (280ms): Fade out caption/description & transition white CeyGo back to image-filled letters
      if (startWhite > 0.01) {
        const unfaded = await animateTween(token, 280, (raw) => {
          const val = startWhite * (1 - easeOutQuad(raw));
          whiteFillProgressRef.current = val;
          mask?.setWhiteFillOpacity(val);
        });
        if (!unfaded) return;
      } else {
        whiteFillProgressRef.current = 0;
        mask?.setWhiteFillOpacity(0);
      }

      // Restore transparent glass navbar styling
      delete document.documentElement.dataset.ceygoNavHidden;
      delete document.documentElement.dataset.ceygoNavDark;

      // Step B (950ms): Reverse the CeyGo mask zoom smoothly back out to full-screen hero background
      if (startZoom > 0.01) {
        const reversedZoom = await animateTween(token, 950, (raw) => {
          const val = startZoom * (1 - easeInOutCubic(raw));
          zoomProgressRef.current = val;
          mask?.setZoomProgress(val);
        });
        if (!reversedZoom) return;
      }

      zoomProgressRef.current = 0;
      whiteFillProgressRef.current = 0;
      mask?.setZoomProgress(0);
      mask?.setWhiteFillOpacity(0);
      mask?.setMaskLayerOpacity(0);

      // Step C: Restore HOME_IDLE (foreground fades smoothly back in, fresh 5s slideshow timer starts)
      document.body.style.overflow = "";
      resetHeroParallaxTransforms();
      setHeroEntranceKey((k) => k + 1);
      updateState("HOME_IDLE");

      // If user interrupted mid-zoom before the screen became opaque, crossfade smoothly after settling
      if (!swappedWhileOpaque) {
        void slideshowRef.current?.triggerManualAdvance();
      }
    },
    [animateTween, cancelActiveAnimation, resetHeroParallaxTransforms, updateState]
  );

  // Listen for Home / Logo click events and Browser Back / Forward history changes
  useEffect(() => {
    const onReturnHomeEvent = () => {
      void returnToHome(false);
    };

    const onPopState = (e: PopStateEvent) => {
      if (e.state?.ceygoView === "brand") {
        void startBrandTransition(true);
      } else {
        void returnToHome(true);
      }
    };

    window.addEventListener("ceygo:return-home", onReturnHomeEvent);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("ceygo:return-home", onReturnHomeEvent);
      window.removeEventListener("popstate", onPopState);
    };
  }, [returnToHome, startBrandTransition]);

  // Bidirectional scroll-triggered transitions between Landing Hero <-> CeyGo Brand Screen <-> Page Content
  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > 8) {
        lastScrolledBelowTopRef.current = performance.now();
      }
    };

    const onWheel = (e: WheelEvent) => {
      const state = stateRef.current;
      const now = performance.now();

      // At Landing Hero (top): scrolling down plays the forward CeyGo text-mask transition
      if (
        state === "HOME_IDLE" &&
        introLoaderController.getStage() === "COMPLETE" &&
        window.scrollY <= 4 &&
        e.deltaY > 22
      ) {
        if (now - stateEnteredAtRef.current < 420) return;
        e.preventDefault();
        void startBrandTransition(false);
        return;
      }

      // At CeyGo Brand Screen (top): scrolling UP plays the reverse CeyGo text-mask transition back to Landing Hero
      // (while scrolling DOWN natively scrolls into The CeyGo Experience & Journey Collection below!)
      if (state === "BRAND_IDLE" && window.scrollY <= 2 && e.deltaY < -24) {
        if (
          now - stateEnteredAtRef.current < 420 ||
          now - lastScrolledBelowTopRef.current < 480
        ) {
          return;
        }
        e.preventDefault();
        void returnToHome(false);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1 && window.scrollY <= 6) {
        touchStartYRef.current = e.touches[0].clientY;
      } else {
        touchStartYRef.current = null;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (touchStartYRef.current === null || e.touches.length !== 1) return;
      const state = stateRef.current;
      const now = performance.now();
      const deltaY = touchStartYRef.current - e.touches[0].clientY; // > 0 = swipe up (scroll down), < 0 = pull down (scroll up)

      if (
        state === "HOME_IDLE" &&
        introLoaderController.getStage() === "COMPLETE" &&
        window.scrollY <= 4 &&
        deltaY > 45
      ) {
        if (now - stateEnteredAtRef.current < 420) return;
        touchStartYRef.current = null;
        e.preventDefault();
        void startBrandTransition(false);
        return;
      }

      if (state === "BRAND_IDLE" && window.scrollY <= 2 && deltaY < -50) {
        if (
          now - stateEnteredAtRef.current < 420 ||
          now - lastScrolledBelowTopRef.current < 480
        ) {
          return;
        }
        touchStartYRef.current = null;
        e.preventDefault();
        void returnToHome(false);
      }
    };

    const onTouchEnd = () => {
      touchStartYRef.current = null;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [returnToHome, startBrandTransition]);

  // Coordinated scroll-linked Hero Parallax (HOME_IDLE) & Brand Reveal Scroll Exit (BRAND_IDLE)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    return cinematicScrollEngine.subscribe(el, ({ scrollY, vh, intensity }) => {
      const state = stateRef.current;

      if (state === "HOME_IDLE") {
        if (scrollY <= 1 || intensity <= 0) {
          if (bgParallaxRef.current) {
            bgParallaxRef.current.style.transform = "translate3d(0, 0, 0)";
          }
          if (fgParallaxRef.current) {
            fgParallaxRef.current.style.transform = "translate3d(0, 0, 0)";
            fgParallaxRef.current.style.opacity = "1";
          }
          return;
        }

        const clampedScroll = Math.min(vh, Math.max(0, scrollY));
        const bgY = (clampedScroll * 0.25 * intensity).toFixed(2);
        const fgY = (-Math.min(52, clampedScroll * 0.14) * intensity).toFixed(2);
        const fgOpacity = Math.max(
          0,
          1 - (clampedScroll / Math.max(1, vh * 0.72)) * 0.9
        ).toFixed(3);

        if (bgParallaxRef.current) {
          bgParallaxRef.current.style.transform = `translate3d(0, ${bgY}px, 0)`;
        }
        if (fgParallaxRef.current) {
          fgParallaxRef.current.style.transform = `translate3d(0, ${fgY}px, 0)`;
          fgParallaxRef.current.style.opacity = fgOpacity;
        }
        return;
      }

      if (state === "BRAND_IDLE") {
        const progress = Math.min(
          1,
          Math.max(0, scrollY / Math.max(1, vh * 0.78))
        );
        brandRevealRef.current?.applyScrollExit(progress, intensity);
      }
    });
  }, []);

  // Coordinate with "Your Window to the World" intro timeline & continuous camera scale
  useEffect(() => {
    setIntroStage(introLoaderController.getStage());
    const initialScale = introLoaderController.getCameraScale();
    if (bgIntroScaleRef.current) {
      bgIntroScaleRef.current.style.transform =
        initialScale === 1 ? "scale(1)" : `scale(${initialScale.toFixed(4)})`;
    }

    const unsubStage = introLoaderController.subscribeStage((next) => {
      setIntroStage(next);
      if (next === "COMPLETE") {
        stateEnteredAtRef.current = performance.now();
      }
    });

    const unsubScale = introLoaderController.subscribeCameraScale((scale) => {
      if (bgIntroScaleRef.current) {
        bgIntroScaleRef.current.style.transform =
          scale === 1 ? "scale(1)" : `scale(${scale.toFixed(4)})`;
      }
    });

    return () => {
      unsubStage();
      unsubScale();
    };
  }, []);

  // Clean up everything on unmount (e.g. navigating to /tours, /about, /contact)
  useEffect(() => {
    return () => {
      cancelActiveAnimation();
      document.body.style.overflow = "";
      delete document.documentElement.dataset.ceygoNavHidden;
      delete document.documentElement.dataset.ceygoNavDark;
    };
  }, [cancelActiveAnimation]);

  const handleScrollToContent = useCallback(() => {
    const target = document.getElementById("discover");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const isHomeIdle = transitionState === "HOME_IDLE";
  const isIntroRevealed =
    introStage === "HERO_REVEAL" || introStage === "COMPLETE";
  const isIntroComplete = introStage === "COMPLETE";
  const showHeroForeground = isHomeIdle && isIntroRevealed;
  const showBrandContent =
    transitionState === "BRAND_CONTENT_REVEAL" ||
    transitionState === "BRAND_IDLE";
  const showSolidBlackBackdrop =
    transitionState === "BRAND_CONTENT_REVEAL" ||
    transitionState === "BRAND_IDLE";

  const resolvedHeadline =
    heroHeadline || "Discover the Pearl of the Indian Ocean.";
  const ofTheIndex = resolvedHeadline.indexOf(" of the ");
  const headlineLine1 =
    ofTheIndex > 0 ? resolvedHeadline.slice(0, ofTheIndex) : resolvedHeadline;
  const headlineLine2 =
    ofTheIndex > 0 ? resolvedHeadline.slice(ofTheIndex + 1) : null;

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-screen min-h-[100svh] w-full flex-col items-center justify-end overflow-hidden bg-[#043D4D] pb-20 pt-28 sm:pb-24"
    >
      {/* Outer Parallax Wrapper with vertical overscan + Intro Camera Wrapper */}
      <div
        ref={bgParallaxRef}
        className="pointer-events-none absolute -inset-y-[10%] inset-x-0 z-0 transform-gpu"
      >
        <div
          ref={bgIntroScaleRef}
          className="h-full w-full origin-center transform-gpu will-change-transform"
        >
          <HeroSlideshow
            ref={slideshowRef}
            paused={!isHomeIdle || !isIntroComplete}
            kenBurnsPaused={!isHomeIdle || !isIntroRevealed}
          />
        </div>
      </div>

      {/* Stage 1 Foreground Hero Content */}
      <div
        className={`relative z-10 mx-auto w-full max-w-[1040px] transition-all duration-[400ms] ease-out ${
          showHeroForeground
            ? "translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-3 opacity-0"
        }`}
      >
        <div
          ref={fgParallaxRef}
          key={heroEntranceKey}
          className="flex w-full flex-col items-center px-6 text-center transform-gpu sm:px-14 md:px-20"
        >
          <p
            className={`${
              isIntroRevealed ? "animate-ceygo-hero-1" : "opacity-0"
            } text-[12px] font-semibold uppercase tracking-[3px] text-white/90 drop-shadow-[0_1px_4px_rgba(4,40,52,0.3)]`}
          >
            YOUR JOURNEY BEGINS HERE
          </p>

          <h1 className="mx-auto mt-4 max-w-[950px] text-center text-[clamp(32px,4.2vw,64px)] font-extrabold leading-[1.12] tracking-[-0.5px] text-white [text-wrap:balance] drop-shadow-[0_2px_10px_rgba(4,40,52,0.32)]">
            {headlineLine2 ? (
              <>
                <span className="block overflow-hidden pb-1">
                  <span
                    className={`${
                      isIntroRevealed ? "animate-ceygo-hero-line-1" : "opacity-0"
                    } block`}
                  >
                    {headlineLine1}
                  </span>
                </span>
                <span className="block overflow-hidden pb-1">
                  <span
                    className={`${
                      isIntroRevealed ? "animate-ceygo-hero-line-2" : "opacity-0"
                    } block`}
                  >
                    {headlineLine2}
                  </span>
                </span>
              </>
            ) : (
              <span className="block overflow-hidden pb-1">
                <span
                  className={`${
                    isIntroRevealed ? "animate-ceygo-hero-line-1" : "opacity-0"
                  } block`}
                >
                  {headlineLine1}
                </span>
              </span>
            )}
          </h1>

          <p
            className={`${
              isIntroRevealed ? "animate-ceygo-hero-3" : "opacity-0"
            } mx-auto mt-5 max-w-[740px] text-center text-[clamp(15px,1.25vw,20px)] font-semibold leading-[1.6] text-white/95 [text-wrap:pretty] drop-shadow-[0_1px_6px_rgba(4,40,52,0.32)]`}
          >
            Experience the extraordinary beauty of Sri Lanka with CeyGo Travels.
            We create personalized journeys that blend breathtaking landscapes,
            rich cultural heritage, and unforgettable adventures.
          </p>

          <div
            className={`${
              isIntroRevealed ? "animate-ceygo-hero-4" : "opacity-0"
            } mx-auto mt-7 flex items-center justify-center`}
          >
            <button
              type="button"
              onClick={() => void startBrandTransition(false)}
              disabled={!showHeroForeground}
              className="inline-flex h-[48px] cursor-pointer items-center justify-center rounded-[6px] border border-white/50 bg-white/[0.12] px-[28px] text-[16px] font-semibold text-white backdrop-blur-md transition-all duration-200 hover:border-white/85 hover:bg-white/[0.22] active:scale-[0.98] disabled:pointer-events-none"
            >
              Begin Your Journey
            </button>
          </div>

          {/* Mobile Minimal Social Row */}
          <div
            aria-label="Social Media Links"
            className={`${
              isIntroRevealed ? "animate-ceygo-hero-5" : "opacity-0"
            } mt-7 flex items-center justify-center gap-5 md:hidden`}
          >
            {standardSocials.map((social) => (
              <a
                key={social.platform}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.platform}
                title={social.platform}
                className="p-1 text-white/85 transition-opacity duration-200 hover:text-white"
              >
                <HeroSocialIcon platform={social.platform} />
              </a>
            ))}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with us on WhatsApp"
              title="Chat with us"
              className="relative flex h-[38px] w-[38px] items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_0_16px_rgba(37,211,102,0.42)] transition-transform duration-200 hover:scale-105 active:scale-95"
            >
              <span
                aria-hidden="true"
                className="animate-ceygo-wa-pulse pointer-events-none absolute inset-0 rounded-full bg-[#25D366]"
              />
              <WhatsAppOfficialIcon className="relative z-10 h-5 w-5" />
            </a>
          </div>
        </div>
      </div>

      {/* Desktop Vertically Centered Right Social Panel with Decorative Lines */}
      <aside
        key={`social-${heroEntranceKey}`}
        aria-label="Social Media Links"
        className={`${
          isIntroRevealed ? "animate-ceygo-hero-5" : "opacity-0"
        } absolute right-6 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-center gap-4 transition-all duration-[400ms] ease-out md:flex lg:right-8 ${
          showHeroForeground ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <span className="h-[40px] w-px bg-white/50" aria-hidden="true" />
        {standardSocials.map((social) => (
          <a
            key={social.platform}
            href={social.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={social.platform}
            title={social.platform}
            className="group relative flex h-7 w-7 items-center justify-center text-white/85 drop-shadow-[0_1px_6px_rgba(4,61,77,0.45)] transition-all duration-200 hover:scale-110 hover:text-white"
          >
            <HeroSocialIcon platform={social.platform} />
            <span
              role="tooltip"
              className="pointer-events-none absolute right-full mr-3 translate-x-1 whitespace-nowrap rounded-md border border-white/15 bg-[#043D4D]/90 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-md backdrop-blur-md transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
            >
              {social.platform}
            </span>
          </a>
        ))}

        {/* Highlighted Primary Contact Action — WhatsApp */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with us on WhatsApp"
          title="Chat with us"
          className="group relative flex h-[38px] w-[38px] items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_0_16px_rgba(37,211,102,0.42)] transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <span
            aria-hidden="true"
            className="animate-ceygo-wa-pulse pointer-events-none absolute inset-0 rounded-full bg-[#25D366]"
          />
          <WhatsAppOfficialIcon className="relative z-10 h-5 w-5" />
          <span
            role="tooltip"
            className="pointer-events-none absolute right-full mr-3 translate-x-1 whitespace-nowrap rounded-md border border-white/20 bg-[#043D4D]/92 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-md backdrop-blur-md transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
          >
            Chat with us
          </span>
        </a>
        <span className="h-[40px] w-px bg-white/50" aria-hidden="true" />
      </aside>

      {/* Bottom-Center Scroll-to-Discover Indicator */}
      <a
        href="#discover"
        aria-label="Scroll to discover"
        className={`${
          isIntroRevealed ? "animate-ceygo-hero-6" : "opacity-0"
        } absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-0.5 text-[10px] font-medium uppercase tracking-[0.22em] text-white/75 transition-all duration-[400ms] ease-out hover:text-white sm:bottom-5 ${
          showHeroForeground ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <span>Discover</span>
        <ChevronDown className="animate-ceygo-scroll-cue h-3.5 w-3.5" />
      </a>

      {/* Always-mounted SVG Luminance Mask Layer (measures live Flexbox heading for 0px alignment) */}
      <BrandTextMask ref={maskRef} measureTarget={measureBrandHeading} />

      {/* Unified Centered Flexbox Brand Reveal: CeyGo + Caption + Description + Double-Chevron */}
      <BrandReveal
        ref={brandRevealRef}
        contentVisible={showBrandContent}
        solidBlackBackdrop={showSolidBlackBackdrop}
        interactive={transitionState === "BRAND_IDLE"}
        onScrollToContent={handleScrollToContent}
      />
    </section>
  );
}
