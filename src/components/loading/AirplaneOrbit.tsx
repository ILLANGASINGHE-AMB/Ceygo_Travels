"use client";

import { forwardRef, useCallback, useRef } from "react";
import {
  AIRPLANE_FINAL_POSE,
  AIRPLANE_LOCAL_PATH,
  BACK_ORBIT_PATH,
  CYAN_RIBBON_PATH,
  DARK_SWOOSH_PATH,
  FRONT_ORBIT_PATH,
} from "@/components/loading/logoVectors";

export interface AirplaneOrbitHandle {
  /**
   * Updates the airplane position, tangent rotation, front/back layer depth,
   * and fading Tropical Teal / brand-blue flight trail at orbit progress `u` in [0, 1].
   */
  setOrbitState: (
    u: number,
    planeOpacity: number,
    trailOpacity: number,
    swooshProgress: number
  ) => void;
  /** Snap immediately to completed static logo pose (used for reduced-motion) */
  setStaticCompletedLogo: () => void;
}

interface OrbitLayerProps {
  trailGradId: string;
}

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

/**
 * Layers 2 & 3 — Elliptical 3D Airplane Orbit, Cinematic Flight Trail, and Orbital Swoosh.
 * Exposes `BackLayer` (rendered behind AnimatedGlobe) and `FrontLayer` (rendered in front of AnimatedGlobe)
 * through a single synchronized controller ref (`useAirplaneOrbitRefs`).
 */
export function useAirplaneOrbitRefs() {
  const backPathMeasureRef = useRef<SVGPathElement | null>(null);
  const frontPathMeasureRef = useRef<SVGPathElement | null>(null);

  const backTrailRef = useRef<SVGPathElement | null>(null);
  const frontTrailRef = useRef<SVGPathElement | null>(null);
  const backGradRef = useRef<SVGLinearGradientElement | null>(null);
  const frontGradRef = useRef<SVGLinearGradientElement | null>(null);

  const backPlaneRef = useRef<SVGGElement | null>(null);
  const frontPlaneRef = useRef<SVGGElement | null>(null);
  const swooshGroupRef = useRef<SVGGElement | null>(null);

  const setOrbitState = useCallback(
    (
      uRaw: number,
      planeOpacity: number,
      trailOpacity: number,
      swooshProgress: number
    ) => {
    const backMeasure = backPathMeasureRef.current;
    const frontMeasure = frontPathMeasureRef.current;
    if (!backMeasure || !frontMeasure) return;

    let backLen = 0;
    let frontLen = 0;
    try {
      backLen = backMeasure.getTotalLength();
      frontLen = frontMeasure.getTotalLength();
    } catch {
      return;
    }
    const totalLen = backLen + frontLen;
    if (totalLen <= 1) return;

    const u = clamp(uRaw, 0, 1);
    const s = u * totalLen;
    const trailWindow = totalLen * 0.34;
    const sStart = Math.max(0, s - trailWindow);

    // 1. Update Rear Trail Segment [0, backLen] intersect [sStart, s]
    if (backTrailRef.current) {
      const b0 = clamp(sStart, 0, backLen);
      const b1 = clamp(s, 0, backLen);
      const bSeg = b1 - b0;
      if (bSeg > 0.5 && trailOpacity > 0.005) {
        backTrailRef.current.style.opacity = trailOpacity.toFixed(3);
        backTrailRef.current.style.strokeDasharray = `0 ${b0.toFixed(
          2
        )} ${bSeg.toFixed(2)} ${(backLen + 30).toFixed(2)}`;
        if (backGradRef.current) {
          const pTail = backMeasure.getPointAtLength(b0);
          const pHead = backMeasure.getPointAtLength(b1);
          backGradRef.current.setAttribute("x1", pTail.x.toFixed(1));
          backGradRef.current.setAttribute("y1", pTail.y.toFixed(1));
          backGradRef.current.setAttribute("x2", pHead.x.toFixed(1));
          backGradRef.current.setAttribute("y2", pHead.y.toFixed(1));
        }
      } else {
        backTrailRef.current.style.opacity = "0";
      }
    }

    // 2. Update Front Trail Segment [backLen, totalLen] intersect [sStart, s]
    if (frontTrailRef.current) {
      const f0 = clamp(sStart - backLen, 0, frontLen);
      const f1 = clamp(s - backLen, 0, frontLen);
      const fSeg = f1 - f0;
      if (fSeg > 0.5 && trailOpacity > 0.005) {
        frontTrailRef.current.style.opacity = trailOpacity.toFixed(3);
        frontTrailRef.current.style.strokeDasharray = `0 ${f0.toFixed(
          2
        )} ${fSeg.toFixed(2)} ${(frontLen + 30).toFixed(2)}`;
        if (frontGradRef.current) {
          const pTail = frontMeasure.getPointAtLength(f0);
          const pHead = frontMeasure.getPointAtLength(f1);
          frontGradRef.current.setAttribute("x1", pTail.x.toFixed(1));
          frontGradRef.current.setAttribute("y1", pTail.y.toFixed(1));
          frontGradRef.current.setAttribute("x2", pHead.x.toFixed(1));
          frontGradRef.current.setAttribute("y2", pHead.y.toFixed(1));
        }
      } else {
        frontTrailRef.current.style.opacity = "0";
      }
    }

    // 3. Position & Rotate Airplane on either Back Layer (behind globe) or Front Layer (in front of globe)
    const delta = 2.2;
    if (u >= 0.9995) {
      if (backPlaneRef.current) backPlaneRef.current.style.opacity = "0";
      if (frontPlaneRef.current) {
        frontPlaneRef.current.style.opacity = clamp(planeOpacity, 0, 1).toFixed(3);
        frontPlaneRef.current.setAttribute(
          "transform",
          `translate(${AIRPLANE_FINAL_POSE.x} ${AIRPLANE_FINAL_POSE.y}) rotate(${AIRPLANE_FINAL_POSE.angleDeg})`
        );
      }
    } else if (s < backLen) {
      // Rear Orbit — behind AnimatedGlobe
      const pt = backMeasure.getPointAtLength(s);
      const pA = backMeasure.getPointAtLength(Math.max(0, s - delta));
      const pB = backMeasure.getPointAtLength(Math.min(backLen, s + delta));
      const ang = (Math.atan2(pB.y - pA.y, pB.x - pA.x) * 180) / Math.PI;

      if (frontPlaneRef.current) frontPlaneRef.current.style.opacity = "0";
      if (backPlaneRef.current) {
        backPlaneRef.current.style.opacity = clamp(planeOpacity, 0, 1).toFixed(3);
        backPlaneRef.current.setAttribute(
          "transform",
          `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)}) rotate(${ang.toFixed(2)})`
        );
      }
    } else {
      // Front Orbit — in front of AnimatedGlobe
      const fs = s - backLen;
      const pt = frontMeasure.getPointAtLength(fs);
      const pA = frontMeasure.getPointAtLength(Math.max(0, fs - delta));
      const pB = frontMeasure.getPointAtLength(Math.min(frontLen, fs + delta));
      const ang = (Math.atan2(pB.y - pA.y, pB.x - pA.x) * 180) / Math.PI;

      if (backPlaneRef.current) backPlaneRef.current.style.opacity = "0";
      if (frontPlaneRef.current) {
        frontPlaneRef.current.style.opacity = clamp(planeOpacity, 0, 1).toFixed(3);
        frontPlaneRef.current.setAttribute(
          "transform",
          `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)}) rotate(${ang.toFixed(2)})`
        );
      }
    }

    // 4. Original Orbital Swoosh reveal (Stage 3 Logo Completion)
    if (swooshGroupRef.current) {
      swooshGroupRef.current.style.opacity = clamp(swooshProgress, 0, 1).toFixed(3);
    }
  }, []);

  const setStaticCompletedLogo = useCallback(() => {
    if (backTrailRef.current) backTrailRef.current.style.opacity = "0";
    if (frontTrailRef.current) frontTrailRef.current.style.opacity = "0";
    if (backPlaneRef.current) backPlaneRef.current.style.opacity = "0";
    if (frontPlaneRef.current) {
      frontPlaneRef.current.style.opacity = "1";
      frontPlaneRef.current.setAttribute(
        "transform",
        `translate(${AIRPLANE_FINAL_POSE.x} ${AIRPLANE_FINAL_POSE.y}) rotate(${AIRPLANE_FINAL_POSE.angleDeg})`
      );
    }
    if (swooshGroupRef.current) {
      swooshGroupRef.current.style.opacity = "1";
    }
  }, []);

  return {
    refs: {
      backPathMeasureRef,
      frontPathMeasureRef,
      backTrailRef,
      frontTrailRef,
      backGradRef,
      frontGradRef,
      backPlaneRef,
      frontPlaneRef,
      swooshGroupRef,
    },
    setOrbitState,
    setStaticCompletedLogo,
  };
}

export const AirplaneOrbitBackLayer = forwardRef<
  SVGGElement,
  OrbitLayerProps & {
    measureRef: React.RefObject<SVGPathElement | null>;
    trailRef: React.RefObject<SVGPathElement | null>;
    planeRef: React.RefObject<SVGGElement | null>;
  }
>(function AirplaneOrbitBackLayer(
  { trailGradId, measureRef, trailRef, planeRef },
  ref
) {
  return (
    <g ref={ref}>
      {/* Hidden geometry measurement path */}
      <path ref={measureRef} d={BACK_ORBIT_PATH} fill="none" stroke="none" />

      {/* Rear Flight Trail (occluded behind globe) */}
      <path
        ref={trailRef}
        d={BACK_ORBIT_PATH}
        fill="none"
        stroke={`url(#${trailGradId})`}
        strokeWidth="4.2"
        strokeLinecap="round"
        style={{ opacity: 0, strokeDasharray: "0 9999" }}
      />

      {/* Rear Airplane (occluded behind globe during back half of orbit) */}
      <g ref={planeRef} style={{ opacity: 0 }}>
        <path d={AIRPLANE_LOCAL_PATH} fill="#023165" />
      </g>
    </g>
  );
});

export const AirplaneOrbitFrontLayer = forwardRef<
  SVGGElement,
  OrbitLayerProps & {
    swooshClipId: string;
    measureRef: React.RefObject<SVGPathElement | null>;
    trailRef: React.RefObject<SVGPathElement | null>;
    planeRef: React.RefObject<SVGGElement | null>;
    swooshGroupRef: React.RefObject<SVGGElement | null>;
  }
>(function AirplaneOrbitFrontLayer(
  { trailGradId, swooshClipId, measureRef, trailRef, planeRef, swooshGroupRef },
  ref
) {
  return (
    <g ref={ref}>
      {/* Hidden geometry measurement path */}
      <path ref={measureRef} d={FRONT_ORBIT_PATH} fill="none" stroke="none" />

      {/* Layer 2: Original CeyGo Orbital Swoosh (Dark Navy + Bright Cyan Ribbon) */}
      <g
        ref={swooshGroupRef}
        clipPath={`url(#${swooshClipId})`}
        style={{ opacity: 0 }}
      >
        <path d={DARK_SWOOSH_PATH} fill="#023165" />
        <path d={CYAN_RIBBON_PATH} fill="#00AEEF" />
      </g>

      {/* Front Flight Trail (passes in front of globe) */}
      <path
        ref={trailRef}
        d={FRONT_ORBIT_PATH}
        fill="none"
        stroke={`url(#${trailGradId})`}
        strokeWidth="4.4"
        strokeLinecap="round"
        style={{ opacity: 0, strokeDasharray: "0 9999" }}
      />

      {/* Layer 3: Front CeyGo Airplane (lands continuously at exact static logo pose) */}
      <g
        ref={planeRef}
        transform={`translate(${AIRPLANE_FINAL_POSE.x} ${AIRPLANE_FINAL_POSE.y}) rotate(${AIRPLANE_FINAL_POSE.angleDeg})`}
        style={{ opacity: 0 }}
      >
        <path d={AIRPLANE_LOCAL_PATH} fill="#023165" />
      </g>
    </g>
  );
});
