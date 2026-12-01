"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import {
  GLOBE_CIRCLE,
  LOWER_GLOBE_PATH,
  UPPER_GLOBE_PATH,
} from "@/components/loading/logoVectors";

export interface AnimatedGlobeHandle {
  /** Stage 1: Set globe entrance opacity (0 -> 1) and scale (0.85 -> 1) around globe center */
  setEntrance: (opacity: number, scale: number) => void;
  /** Stage 3: Set swoosh negative-space carve reveal (0 = solid sphere, 1 = carved hemispheres) */
  setCarveReveal: (progress: number) => void;
}

interface AnimatedGlobeProps {
  gradientId: string;
}

/**
 * Layer 1 — Animated CeyGo Globe.
 * Renders the full 3D cyan-to-deep-ocean sphere during Globe Entrance & Airplane Orbit,
 * then smoothly reveals the negative-space swoosh channel during Logo Completion.
 */
export const AnimatedGlobe = forwardRef<
  AnimatedGlobeHandle,
  AnimatedGlobeProps
>(function AnimatedGlobe({ gradientId }, ref) {
  const groupRef = useRef<SVGGElement | null>(null);
  const fullSphereBridgeRef = useRef<SVGCircleElement | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      setEntrance: (opacity: number, scale: number) => {
        const g = groupRef.current;
        if (!g) return;
        const clampedO = Math.min(1, Math.max(0, opacity));
        const { cx, cy } = GLOBE_CIRCLE;
        g.style.opacity = clampedO.toFixed(3);
        g.setAttribute(
          "transform",
          `translate(${cx} ${cy}) scale(${scale.toFixed(4)}) translate(${-cx} ${-cy})`
        );
      },
      setCarveReveal: (progress: number) => {
        const bridge = fullSphereBridgeRef.current;
        if (!bridge) return;
        const bridgeOpacity = 1 - Math.min(1, Math.max(0, progress));
        bridge.style.opacity = bridgeOpacity.toFixed(3);
      },
    }),
    []
  );

  return (
    <g
      ref={groupRef}
      style={{ opacity: 0 }}
      transform={`translate(${GLOBE_CIRCLE.cx} ${GLOBE_CIRCLE.cy}) scale(0.85) translate(${-GLOBE_CIRCLE.cx} ${-GLOBE_CIRCLE.cy})`}
    >
      {/* Sliced upper-left & lower-right hemispheres matching the original CeyGo logo */}
      <path d={UPPER_GLOBE_PATH} fill={`url(#${gradientId})`} />
      <path d={LOWER_GLOBE_PATH} fill={`url(#${gradientId})`} />

      {/* Seamless full-sphere bridge active during Stages 1 & 2 so the rear orbit passes behind a solid globe */}
      <circle
        ref={fullSphereBridgeRef}
        cx={GLOBE_CIRCLE.cx}
        cy={GLOBE_CIRCLE.cy}
        r={GLOBE_CIRCLE.r}
        fill={`url(#${gradientId})`}
      />
    </g>
  );
});
