"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { HeroSlideData } from "@/components/transitions/types";
import {
  HERO_BACKGROUND_ASSETS,
  heroBackgroundController,
  preloadAndDecodeHeroImage,
} from "@/lib/hero-background-controller";

export const HERO_SLIDES = HERO_BACKGROUND_ASSETS;

const SLIDE_INTERVAL_MS = 5000;
const CROSSFADE_MS = 1200;

export interface HeroSlideshowHandle {
  /** Returns the currently displayed hero slide */
  getCurrentSlide: () => HeroSlideData | null;
  /** Preloads & decodes the upcoming slide in the shuffled queue */
  preloadUpcoming: () => Promise<void>;
  /**
   * Used when returning from the opaque CeyGo brand reveal:
   * selects a fresh non-repeating slide (excluding `excludeSlideId`),
   * decodes it, and swaps it underneath the mask with zero flash of the old slide.
   */
  swapWhileHiddenForReturn: (
    excludeSlideId?: string | null
  ) => Promise<HeroSlideData>;
  /**
   * Smoothly crossfades to a fresh shuffled slide when Home/Logo is clicked
   * while already on the landing hero, safely ignoring rapid duplicate clicks.
   */
  triggerManualAdvance: () => Promise<void>;
}

interface HeroSlideshowProps {
  paused?: boolean;
  kenBurnsPaused?: boolean;
  onActiveSlideChange?: (slide: HeroSlideData) => void;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export const HeroSlideshow = forwardRef<HeroSlideshowHandle, HeroSlideshowProps>(
  function HeroSlideshow(
    { paused = false, kenBurnsPaused, onActiveSlideChange },
    ref
  ) {
    const isKenBurnsPaused = kenBurnsPaused ?? paused;
    const containerRef = useRef<HTMLDivElement | null>(null);
    const cleanupTimerRef = useRef<number | null>(null);
    const transitionLockRef = useRef(false);
    const mountedRef = useRef(true);
    const pausedRef = useRef(paused);

    const [activeSlide, setActiveSlide] = useState<HeroSlideData | null>(null);
    const [previousSlide, setPreviousSlide] = useState<HeroSlideData | null>(
      null
    );
    const [incomingVisible, setIncomingVisible] = useState(true);
    const [transitionKey, setTransitionKey] = useState(0);
    const [timerNonce, setTimerNonce] = useState(0);

    const activeSlideRef = useRef<HeroSlideData | null>(null);

    const [isTabVisible, setIsTabVisible] = useState(true);
    const [isInViewport, setIsInViewport] = useState(true);
    const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

    useEffect(() => {
      pausedRef.current = paused;
    }, [paused]);

    useEffect(() => {
      mountedRef.current = true;
      return () => {
        mountedRef.current = false;
        if (cleanupTimerRef.current !== null) {
          window.clearTimeout(cleanupTimerRef.current);
          cleanupTimerRef.current = null;
        }
      };
    }, []);

    // Select or consume the shared initial slide before first paint so SplashLoader & HeroSlideshow match 1:1
    useIsomorphicLayoutEffect(() => {
      const initial =
        heroBackgroundController.consumeSharedIntroSlideOrSelectFresh();
      activeSlideRef.current = initial;
      setActiveSlide(initial);
      setPreviousSlide(null);
      setIncomingVisible(true);
      setTransitionKey(1);
    }, []);

    useEffect(() => {
      if (activeSlide) {
        activeSlideRef.current = activeSlide;
        onActiveSlideChange?.(activeSlide);
      }
    }, [activeSlide, onActiveSlideChange]);

    useEffect(() => {
      const syncExplicitReducedMotion = () => {
        setPrefersReducedMotion(
          document.documentElement.dataset.reducedMotion === "true"
        );
      };
      syncExplicitReducedMotion();

      const observer = new MutationObserver(syncExplicitReducedMotion);
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-reduced-motion"],
      });
      return () => observer.disconnect();
    }, []);

    useEffect(() => {
      const onVisibilityChange = () => {
        setIsTabVisible(document.visibilityState === "visible");
      };
      onVisibilityChange();
      document.addEventListener("visibilitychange", onVisibilityChange);
      return () =>
        document.removeEventListener("visibilitychange", onVisibilityChange);
    }, []);

    useEffect(() => {
      const el = containerRef.current;
      if (!el || typeof IntersectionObserver === "undefined") return;

      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            setIsInViewport(entry.isIntersecting);
          }
        },
        { threshold: 0.1 }
      );
      observer.observe(el);
      return () => observer.disconnect();
    }, []);

    // Release any mid-crossfade lock cleanly when unpaused
    useEffect(() => {
      if (
        !paused &&
        transitionLockRef.current &&
        cleanupTimerRef.current === null
      ) {
        transitionLockRef.current = false;
      }
    }, [paused]);

    const performCrossfadeToNext = useCallback(
      async (allowWhenPaused = false) => {
        if (transitionLockRef.current) return;
        if (pausedRef.current && !allowWhenPaused) return;

        const current = activeSlideRef.current;
        if (!current) return;

        transitionLockRef.current = true;

        // Peek upcoming slide & ensure decoded before mutating visual layers
        const upcomingPreview = heroBackgroundController.peekUpcomingSlide();
        await preloadAndDecodeHeroImage(upcomingPreview.src);

        if (!mountedRef.current || (pausedRef.current && !allowWhenPaused)) {
          transitionLockRef.current = false;
          return;
        }

        const next = heroBackgroundController.consumeNextSlide(current.id);
        await preloadAndDecodeHeroImage(next.src);

        if (!mountedRef.current || (pausedRef.current && !allowWhenPaused)) {
          transitionLockRef.current = false;
          return;
        }

        if (cleanupTimerRef.current !== null) {
          window.clearTimeout(cleanupTimerRef.current);
          cleanupTimerRef.current = null;
        }

        setPreviousSlide(current);
        activeSlideRef.current = next;
        setActiveSlide(next);
        setTransitionKey((k) => k + 1);
        setTimerNonce((n) => n + 1);

        if (prefersReducedMotion) {
          setIncomingVisible(true);
          setPreviousSlide(null);
          transitionLockRef.current = false;
        } else {
          setIncomingVisible(false);
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              if (!mountedRef.current) return;
              setIncomingVisible(true);
            });
          });

          cleanupTimerRef.current = window.setTimeout(() => {
            if (!mountedRef.current) return;
            setPreviousSlide(null);
            transitionLockRef.current = false;
            cleanupTimerRef.current = null;
          }, CROSSFADE_MS + 60);
        }
      },
      [prefersReducedMotion]
    );

    const swapWhileHiddenForReturn = useCallback(
      async (excludeSlideId?: string | null): Promise<HeroSlideData> => {
        if (cleanupTimerRef.current !== null) {
          window.clearTimeout(cleanupTimerRef.current);
          cleanupTimerRef.current = null;
        }
        transitionLockRef.current = false;

        const avoidId = excludeSlideId ?? activeSlideRef.current?.id ?? null;
        const next = heroBackgroundController.consumeNextSlide(avoidId);
        await preloadAndDecodeHeroImage(next.src);

        if (mountedRef.current) {
          setPreviousSlide(null);
          activeSlideRef.current = next;
          setActiveSlide(next);
          setIncomingVisible(true);
          setTransitionKey((k) => k + 1);
          setTimerNonce((n) => n + 1);
        }

        return next;
      },
      []
    );

    useImperativeHandle(
      ref,
      () => ({
        getCurrentSlide: () => activeSlideRef.current,
        preloadUpcoming: async () => {
          const upcoming = heroBackgroundController.peekUpcomingSlide();
          await preloadAndDecodeHeroImage(upcoming.src);
        },
        swapWhileHiddenForReturn,
        triggerManualAdvance: async () => {
          await performCrossfadeToNext(false);
        },
      }),
      [performCrossfadeToNext, swapWhileHiddenForReturn]
    );

    // Automatic 5-second interval
    useEffect(() => {
      if (!activeSlide || paused || !isTabVisible || !isInViewport) {
        return;
      }

      const timer = window.setTimeout(() => {
        void performCrossfadeToNext(false);
      }, SLIDE_INTERVAL_MS);

      return () => window.clearTimeout(timer);
    }, [
      activeSlide,
      isInViewport,
      isTabVisible,
      paused,
      performCrossfadeToNext,
      timerNonce,
    ]);

    return (
      <div
        ref={containerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#043D4D]"
      >
        {/* Outgoing Layer (maximum 2 active layers at any moment) */}
        {previousSlide && (
          <div className="absolute inset-0 z-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previousSlide.src}
              alt=""
              style={{ objectPosition: previousSlide.objectPosition }}
              className="h-full w-full scale-[1.04] object-cover"
            />
            <div
              className="absolute inset-0"
              style={{ background: previousSlide.overlayGradient }}
            />
          </div>
        )}

        {/* Active / Incoming Layer — freezes exact zoom/transform in place when paused */}
        {activeSlide && (
          <div
            key={`${activeSlide.id}-${transitionKey}`}
            style={{
              opacity: incomingVisible ? 1 : 0,
              transition: prefersReducedMotion
                ? "none"
                : `opacity ${CROSSFADE_MS}ms ease-in-out`,
            }}
            className="absolute inset-0 z-[1]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeSlide.src}
              alt={activeSlide.alt}
              loading="eager"
              decoding="async"
              fetchPriority={transitionKey <= 1 ? "high" : "auto"}
              style={{
                objectPosition: activeSlide.objectPosition,
                animationPlayState: isKenBurnsPaused ? "paused" : "running",
              }}
              className={`h-full w-full object-cover ${
                prefersReducedMotion ? "" : "animate-ceygo-slide-kenburns"
              }`}
            />
            <div
              className="absolute inset-0"
              style={{ background: activeSlide.overlayGradient }}
            />
          </div>
        )}
      </div>
    );
  }
);
