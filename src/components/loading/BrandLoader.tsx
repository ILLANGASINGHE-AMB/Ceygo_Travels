"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import {
  CEYGO_TEXT_PATH,
   LOGO_VIEWBOX,
  TRAVELS_TEXT_PATH,
} from "@/components/loading/logoVectors";
import {
  AnimatedGlobe,
  type AnimatedGlobeHandle,
} from "@/components/loading/AnimatedGlobe";
import {
  AirplaneOrbitBackLayer,
  AirplaneOrbitFrontLayer,
  useAirplaneOrbitRefs,
} from "@/components/loading/AirplaneOrbit";
import {
  hasShownSessionBrandLoader,
  markSessionBrandLoaderComplete,
  prepareEssentialWebsiteAssets,
} from "@/components/loading/LoadingController";
import { heroBackgroundController } from "@/lib/hero-background-controller";
import { introLoaderController } from "@/lib/intro-loader-controller";

interface BrandLoaderProps {
  brandName?: string;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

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
const easeOrbit = createCubicBezier(0.33, 0, 0.2, 1);
const easeOutQuad = (t: number) => 1 - (1 - t) * (1 - t);
const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

/**
 * CeyGo Travels — Cinematic Brand Orbit Loader
 *
 * Coordinated single-timeline animation:
 * - Stage 1 (0–300ms): Globe entrance (opacity 0 -> 1, scale 0.85 -> 1) centered on Warm Ivory (#F7F6F2)
 * - Stage 2 (300–1760ms): Elliptical 3D airplane orbit passing behind then in front of the globe with Tropical Teal flight trail
 * - Stage 3 (1480–2040ms): Continuous airplane arrival into exact logo pose, swoosh alignment, and upward text-mask reveal of "CeyGo" + "Travels"
 * - Hold if essential assets still loading (with subtle Tropical Teal loading line), then
 * - Stage 4 (480ms): Caption fade-out -> smooth overlay exit -> hero reveal & 5s slideshow start
 */
export function BrandLoader({ brandName = "CeyGo Travels" }: BrandLoaderProps) {
  const pathname = usePathname();
  const isHomeEntry = !pathname || pathname === "/";

  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const globeGradId = `ceygo-globe-grad-${safeId}`;
  const backTrailGradId = `ceygo-back-trail-${safeId}`;
  const frontTrailGradId = `ceygo-front-trail-${safeId}`;
  const swooshClipId = `ceygo-swoosh-clip-${safeId}`;
  const ceygoMaskClipId = `ceygo-word-clip-${safeId}`;
  const travelsMaskClipId = `ceygo-travels-clip-${safeId}`;

  const [visible, setVisible] = useState(
    () => !introLoaderController.hasCompletedSession()
  );

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const compositionRef = useRef<HTMLDivElement | null>(null);
  const globeRef = useRef<AnimatedGlobeHandle | null>(null);
  const swooshClipRectRef = useRef<SVGRectElement | null>(null);
  const ceygoWordRef = useRef<SVGPathElement | null>(null);
  const travelsWordRef = useRef<SVGPathElement | null>(null);
  const captionRef = useRef<HTMLParagraphElement | null>(null);
  const barWrapRef = useRef<HTMLDivElement | null>(null);
  const barFillRef = useRef<HTMLDivElement | null>(null);

  const assetProgressRef = useRef(0.15);
  const assetsReadyRef = useRef(false);
  const rafIdRef = useRef<number | null>(null);
  const cancelledRef = useRef(false);

  const { refs: orbitRefs, setOrbitState, setStaticCompletedLogo } =
    useAirplaneOrbitRefs();

  // Synchronously reserve the shared hero background slide before first paint
  useIsomorphicLayoutEffect(() => {
    if (hasShownSessionBrandLoader()) {
      introLoaderController.markImmediateComplete();
      setVisible(false);
      return;
    }

    if (isHomeEntry) {
      heroBackgroundController.acquireSharedIntroSlide();
      document.documentElement.dataset.ceygoIntro = "holding";
      introLoaderController.setCameraScale(1);
    }
  }, [isHomeEntry]);

  useEffect(() => {
    if (hasShownSessionBrandLoader()) {
      introLoaderController.markImmediateComplete();
      setVisible(false);
      return;
    }

    cancelledRef.current = false;

    const cleanupDomLocks = () => {
      document.body.style.overflow = "";
      delete document.documentElement.dataset.ceygoIntro;
    };

    const runTween = (
      durationMs: number,
      onFrame: (rawProgress: number, now: number) => void
    ): Promise<boolean> => {
      return new Promise((resolve) => {
        if (cancelledRef.current) {
          resolve(false);
          return;
        }
        if (durationMs <= 0) {
          onFrame(1, performance.now());
          resolve(true);
          return;
        }
        const start = performance.now();
        const step = (now: number) => {
          if (cancelledRef.current) {
            resolve(false);
            return;
          }
          const raw = clamp((now - start) / durationMs, 0, 1);
          onFrame(raw, now);
          if (raw < 1) {
            rafIdRef.current = window.requestAnimationFrame(step);
          } else {
            rafIdRef.current = null;
            resolve(true);
          }
        };
        rafIdRef.current = window.requestAnimationFrame(step);
      });
    };

    const setWordMaskPose = (
      ceygoProgress: number,
      travelsProgress: number
    ) => {
      // 15px equivalent upward text-mask reveal in SVG coordinate units (~28 SVG units)
      if (ceygoWordRef.current) {
        const p = clamp(ceygoProgress, 0, 1);
        const y = (1 - p) * 28;
        ceygoWordRef.current.style.opacity = p.toFixed(3);
        ceygoWordRef.current.setAttribute(
          "transform",
          `translate(0 ${y.toFixed(2)})`
        );
      }
      if (travelsWordRef.current) {
        const p = clamp(travelsProgress, 0, 1);
        const y = (1 - p) * 26;
        travelsWordRef.current.style.opacity = p.toFixed(3);
        travelsWordRef.current.setAttribute(
          "transform",
          `translate(0 ${y.toFixed(2)})`
        );
      }
    };

    const updateProgressLine = (visualProgress: number) => {
      if (!barFillRef.current) return;
      const pct = clamp(visualProgress, 0, 1);
      barFillRef.current.style.transform = `translateX(0%) scaleX(${pct.toFixed(
        4
      )})`;
    };

    // Start preloading essential website assets asynchronously in parallel
    const readinessPromise = prepareEssentialWebsiteAssets(
      isHomeEntry,
      (fraction) => {
        assetProgressRef.current = Math.max(assetProgressRef.current, fraction);
      }
    ).then(() => {
      assetsReadyRef.current = true;
      assetProgressRef.current = 1;
    });

    const prefersReducedMotion =
      document.documentElement.dataset.reducedMotion === "true" ||
      false;

    // Accessible Reduced-Motion Path: static complete CeyGo logo + short fade
    if (prefersReducedMotion) {
      document.body.style.overflow = "hidden";
      if (compositionRef.current) {
        compositionRef.current.style.transform = "translate3d(0%, 0, 0)";
      }
      globeRef.current?.setEntrance(1, 1);
      globeRef.current?.setCarveReveal(1);
      setStaticCompletedLogo();
      if (swooshClipRectRef.current) {
        swooshClipRectRef.current.setAttribute("width", "420");
      }
      setWordMaskPose(1, 1);
      if (captionRef.current) captionRef.current.style.opacity = "1";
      updateProgressLine(1);

      void (async () => {
        await readinessPromise;
        const held = await runTween(260, () => {});
        if (!held) return;

        cleanupDomLocks();
        markSessionBrandLoaderComplete();
        introLoaderController.setStage("HERO_REVEAL");

        const faded = await runTween(380, (raw) => {
          if (overlayRef.current) {
            overlayRef.current.style.opacity = (1 - easeOutQuad(raw)).toFixed(3);
          }
        });
        if (!faded) return;

        introLoaderController.setStage("COMPLETE");
        setVisible(false);
      })();

      return () => {
        cancelledRef.current = true;
        if (rafIdRef.current !== null) {
          window.cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }
        cleanupDomLocks();
      };
    }

    // =========================================================================
    // Master Coordinated Timeline (Single rAF Sequence)
    // =========================================================================
    document.body.style.overflow = "hidden";
    if (isHomeEntry) {
      document.documentElement.dataset.ceygoIntro = "holding";
    }
    introLoaderController.setStage("PREPARING");

    // Keep globe visually dead-center during Stages 1 & 2 (+25.5% X shift on the 2-column lockup)
    const INITIAL_CENTER_SHIFT_PCT = 25.5;
    if (compositionRef.current) {
      compositionRef.current.style.transform = `translate3d(${INITIAL_CENTER_SHIFT_PCT}%, 0, 0)`;
    }
    setWordMaskPose(0, 0);
    if (swooshClipRectRef.current) {
      swooshClipRectRef.current.setAttribute("width", "0");
    }

    void (async () => {
      // -----------------------------------------------------------------------
      // Stage 1: Globe Entrance (0 – 300ms)
      // opacity: 0 -> 1, scale: 0.85 -> 1.00, centered on Warm Ivory
      // -----------------------------------------------------------------------
      introLoaderController.setStage("DEPARTURE");

      const globeEntered = await runTween(300, (raw) => {
        const eased = easeCinematic(raw);
        globeRef.current?.setEntrance(eased, 0.85 + 0.15 * eased);

        if (captionRef.current) {
          captionRef.current.style.opacity = (eased * 0.85).toFixed(3);
        }
        if (barWrapRef.current) {
          barWrapRef.current.style.opacity = eased.toFixed(3);
        }
        const blended = 0.08 + 0.14 * eased * assetProgressRef.current;
        updateProgressLine(blended);
      });
      if (!globeEntered) return;

      if (captionRef.current) captionRef.current.style.opacity = "1";

      // -----------------------------------------------------------------------
      // Stage 2 & Stage 3: Elliptical 3D Airplane Orbit (1460ms)
      // + Continuous Logo Completion & Brand Typography Mask Reveal
      // -----------------------------------------------------------------------
      introLoaderController.setStage("WINDOW_REVEAL");

      const orbitDurationMs = 1460;
      const orbited = await runTween(orbitDurationMs, (raw) => {
        const u = easeOrbit(raw);

        // Smooth plane fade-in during initial 10% of rear limb entry
        const planeOpacity = easeOutQuad(clamp(raw / 0.1, 0, 1));

        // Thin flight trail builds smoothly and fades gracefully into the permanent swoosh at end of orbit
        const trailIn = easeOutQuad(clamp(raw / 0.14, 0, 1));
        const trailOut = 1 - easeCinematic(clamp((raw - 0.72) / 0.26, 0, 1));
        const trailOpacity = trailIn * trailOut;

        // Progressive orbital swoosh wipe & negative-space globe channel during final front ascent (u >= 0.52)
        const swooshRaw = clamp((u - 0.52) / 0.46, 0, 1);
        const swooshEased = easeCinematic(swooshRaw);
        if (swooshClipRectRef.current) {
          swooshClipRectRef.current.setAttribute(
            "width",
            (46 + 370 * swooshEased).toFixed(1)
          );
        }
        globeRef.current?.setCarveReveal(
          easeCinematic(clamp((u - 0.58) / 0.38, 0, 1))
        );

        setOrbitState(u, planeOpacity, trailOpacity, swooshEased);

        // Re-center full CeyGo Travels lockup smoothly during Logo Completion (raw: 0.62 -> 1.00)
        const recenterP = easeCinematic(clamp((raw - 0.62) / 0.38, 0, 1));
        if (compositionRef.current) {
          const shift = INITIAL_CENTER_SHIFT_PCT * (1 - recenterP);
          compositionRef.current.style.transform = `translate3d(${shift.toFixed(
            3
          )}%, 0, 0)`;
        }

        // Start revealing "CeyGo" & "Travels" typography during final deceleration (raw: 0.70 -> 1.00)
        const ceygoRaw = clamp((raw - 0.7) / 0.3, 0, 1);
        const travelsRaw = clamp((raw - 0.76) / 0.24, 0, 1);
        setWordMaskPose(
          easeCinematic(ceygoRaw) * 0.82,
          easeCinematic(travelsRaw) * 0.72
        );

        // Coordinate loading line with real asset readiness + timeline progress
        const timelineFrac = 0.22 + 0.68 * raw;
        const targetBar = assetsReadyRef.current
          ? timelineFrac
          : Math.min(timelineFrac, 0.18 + 0.72 * assetProgressRef.current);
        updateProgressLine(targetBar);
      });
      if (!orbited) return;

      // Ensure final 18% of typography mask settles cleanly & appreciate the completed logo (240ms)
      introLoaderController.setStage("WINDOW_EXPANSION");
      setOrbitState(1, 1, 0, 1);
      globeRef.current?.setCarveReveal(1);
      if (swooshClipRectRef.current) {
        swooshClipRectRef.current.setAttribute("width", "420");
      }
      if (compositionRef.current) {
        compositionRef.current.style.transform = "translate3d(0%, 0, 0)";
      }

      const settled = await runTween(240, (raw) => {
        const p = easeCinematic(raw);
        setWordMaskPose(0.82 + 0.18 * p, 0.72 + 0.28 * p);
        const targetBar = assetsReadyRef.current
          ? 0.9 + 0.1 * p
          : Math.min(0.92, 0.2 + 0.72 * assetProgressRef.current);
        updateProgressLine(targetBar);
      });
      if (!settled) return;

      setWordMaskPose(1, 1);

      // -----------------------------------------------------------------------
      // If slow internet is still loading the hero background, hold the
      // completed CeyGo logo calmly with a subtle indeterminate Tropical Teal glide
      // -----------------------------------------------------------------------
      if (!assetsReadyRef.current) {
        await new Promise<void>((resolve) => {
          const holdStart = performance.now();
          const tickHold = (now: number) => {
            if (cancelledRef.current || assetsReadyRef.current) {
              resolve();
              return;
            }
            const cycle = ((now - holdStart) % 1200) / 1200;
            const wave = Math.sin(cycle * Math.PI);
            if (barFillRef.current) {
              const tx = -35 + 110 * cycle;
              const sx = 0.28 + 0.22 * wave;
              barFillRef.current.style.transform = `translateX(${tx.toFixed(
                1
              )}%) scaleX(${sx.toFixed(3)})`;
            }
            rafIdRef.current = window.requestAnimationFrame(tickHold);
          };
          rafIdRef.current = window.requestAnimationFrame(tickHold);
        });
      }
      if (cancelledRef.current) return;

      updateProgressLine(1);

      // -----------------------------------------------------------------------
      // Stage 4: Homepage Reveal (480ms continuous exit)
      // Fade out caption & indicator -> fade out Warm Ivory overlay -> trigger hero reveal -> start 5s slideshow
      // -----------------------------------------------------------------------
      cleanupDomLocks();
      markSessionBrandLoaderComplete();
      introLoaderController.setStage("HERO_REVEAL");

      const exited = await runTween(480, (raw) => {
        const captionFade = 1 - easeOutQuad(clamp(raw / 0.45, 0, 1));
        if (captionRef.current) {
          captionRef.current.style.opacity = captionFade.toFixed(3);
        }
        if (barWrapRef.current) {
          barWrapRef.current.style.opacity = captionFade.toFixed(3);
        }

        const overlayFade = 1 - easeCinematic(clamp((raw - 0.12) / 0.88, 0, 1));
        if (overlayRef.current) {
          overlayRef.current.style.opacity = overlayFade.toFixed(3);
        }
      });
      if (!exited) return;

      introLoaderController.setStage("COMPLETE");
      setVisible(false);
    })();

    return () => {
      cancelledRef.current = true;
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      cleanupDomLocks();
    };
  }, [isHomeEntry, setOrbitState, setStaticCompletedLogo]);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-live="polite"
      aria-label={`Loading ${brandName}`}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        backgroundColor: "#F7F6F2",
      }}
      className="fixed inset-0 z-[100] flex min-h-screen min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#F7F6F2] px-6 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] select-none"
    >
      <span className="sr-only">Your journey is about to begin...</span>

      {/* Centered Brand Composition: Mobile ~168px wide, Desktop ~232px wide */}
      <div className="flex flex-col items-center justify-center">
        <div className="w-[168px] sm:w-[208px] md:w-[232px]">
          <div
            ref={compositionRef}
            className="w-full transform-gpu will-change-transform"
          >
            <svg
              width="232"
              height="90"
              viewBox={LOGO_VIEWBOX}
              aria-hidden="true"
              className="block h-auto w-full overflow-visible"
            >
              <defs>
                {/* Authentic CeyGo Globe Radial Ocean Gradient */}
                <radialGradient
                  id={globeGradId}
                  gradientUnits="userSpaceOnUse"
                  cx="195"
                  cy="102"
                  r="258"
                  fx="195"
                  fy="102"
                >
                  <stop offset="0%" stopColor="#35CEFF" />
                  <stop offset="44%" stopColor="#0398FB" />
                  <stop offset="78%" stopColor="#026BA1" />
                  <stop offset="100%" stopColor="#025279" />
                </radialGradient>

                {/* Rear Orbit Trail Gradient (Tropical Teal -> Brand Blue) */}
                <linearGradient
                  id={backTrailGradId}
                  ref={orbitRefs.backGradRef}
                  gradientUnits="userSpaceOnUse"
                  x1="436"
                  y1="146"
                  x2="60"
                  y2="222"
                >
                  <stop offset="0%" stopColor="#087F8C" stopOpacity="0" />
                  <stop offset="55%" stopColor="#087F8C" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#0398FB" stopOpacity="0.9" />
                </linearGradient>

                {/* Front Orbit Trail Gradient (Tropical Teal -> Brand Blue) */}
                <linearGradient
                  id={frontTrailGradId}
                  ref={orbitRefs.frontGradRef}
                  gradientUnits="userSpaceOnUse"
                  x1="60"
                  y1="222"
                  x2="469"
                  y2="86"
                >
                  <stop offset="0%" stopColor="#087F8C" stopOpacity="0" />
                  <stop offset="50%" stopColor="#087F8C" stopOpacity="0.52" />
                  <stop offset="100%" stopColor="#023165" stopOpacity="0.92" />
                </linearGradient>

                {/* Progressive left-to-right clip for Orbital Swoosh completion */}
                <clipPath id={swooshClipId}>
                  <rect
                    ref={swooshClipRectRef}
                    x="40"
                    y="120"
                    width="0"
                    height="200"
                  />
                </clipPath>

                {/* Text-mask clip boxes for "CeyGo" and "Travels" */}
                <clipPath id={ceygoMaskClipId}>
                  <rect x="470" y="108" width="490" height="156" />
                </clipPath>
                <clipPath id={travelsMaskClipId}>
                  <rect x="470" y="244" width="390" height="100" />
                </clipPath>
              </defs>

              {/* 1. Rear Orbit Layer (passes BEHIND the CeyGo Globe) */}
              <AirplaneOrbitBackLayer
                trailGradId={backTrailGradId}
                measureRef={orbitRefs.backPathMeasureRef}
                trailRef={orbitRefs.backTrailRef}
                planeRef={orbitRefs.backPlaneRef}
              />

              {/* 2. Layer 1: CeyGo 3D Globe */}
              <AnimatedGlobe ref={globeRef} gradientId={globeGradId} />

              {/* 3. Front Orbit Layer + Layer 2 (Orbital Swoosh) + Layer 3 (Airplane) */}
              <AirplaneOrbitFrontLayer
                trailGradId={frontTrailGradId}
                swooshClipId={swooshClipId}
                measureRef={orbitRefs.frontPathMeasureRef}
                trailRef={orbitRefs.frontTrailRef}
                planeRef={orbitRefs.frontPlaneRef}
                swooshGroupRef={orbitRefs.swooshGroupRef}
              />

              {/* 4. Layer 4: Original "CeyGo" Vector Typography (text-mask reveal) */}
              <g clipPath={`url(#${ceygoMaskClipId})`}>
                <path
                  ref={ceygoWordRef}
                  d={CEYGO_TEXT_PATH}
                  fill="#015E86"
                  fillRule="evenodd"
                  style={{ opacity: 0 }}
                />
              </g>

              {/* 5. Layer 5: Original "Travels" Vector Typography (text-mask reveal) */}
              <g clipPath={`url(#${travelsMaskClipId})`}>
                <path
                  ref={travelsWordRef}
                  d={TRAVELS_TEXT_PATH}
                  fill="#015075"
                  fillRule="evenodd"
                  style={{ opacity: 0 }}
                />
              </g>
            </svg>
          </div>
        </div>

        {/* Loading Caption */}
        <p
          ref={captionRef}
          style={{ opacity: 0 }}
          className="mt-7 text-center text-[13.5px] font-medium tracking-[0.7px] text-[#647477]"
        >
          Your journey is about to begin...
        </p>

        {/* Minimal Loading Line (120px x 1.5px, translucent Deep Ocean track, Tropical Teal active) */}
        <div
          ref={barWrapRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="mt-3.5 h-[1.5px] w-[120px] overflow-hidden rounded-full bg-[#073A48]/15"
        >
          <div
            ref={barFillRef}
            style={{ transform: "translateX(0%) scaleX(0.08)" }}
            className="h-full w-full origin-left rounded-full bg-[#087F8C] transform-gpu will-change-transform"
          />
        </div>
      </div>
    </div>
  );
}
