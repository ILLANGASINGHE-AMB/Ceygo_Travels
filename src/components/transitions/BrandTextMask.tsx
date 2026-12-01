"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

export interface GlyphAnchor {
  width: number;
  height: number;
  cx: number;
  cy: number;
  baselineY: number;
  fontSize: number;
  letterSpacingPx: number;
  strokeWidth: number;
  px: number;
  py: number;
  initialScale: number;
}

export interface BrandTextMaskHandle {
  /** Prepare & measure glyph interior from the live Flexbox heading after fonts load */
  prepare: () => Promise<GlyphAnchor>;
  /** Set zoom progress u in [0, 1]: 0 = viewport inside oversized letter, 1 = final centered CeyGo */
  setZoomProgress: (u: number) => void;
  /** Set solid white SVG CeyGo fill opacity in [0, 1] */
  setWhiteFillOpacity: (opacity: number) => void;
  /** Show or hide the SVG mask overlay layer */
  setMaskLayerOpacity: (opacity: number) => void;
}

export interface BrandTextMaskProps {
  measureTarget?: () => {
    heading: HTMLElement | null;
    baselineProbe: HTMLElement | null;
  };
}

interface TargetLayoutMetrics {
  width: number;
  height: number;
  cx: number;
  cy: number;
  baselineY: number;
  fontSize: number;
  letterSpacingPx: number;
  strokeWidth: number;
}

/**
 * Measures the rendered "CeyGo" wordmark on an offscreen 2D canvas using the exact
 * resolved next/font family, font-size, and letter-spacing from the live Flexbox heading,
 * finding the deepest solid interior ink point (px, py) and its inscribed ink radius R.
 */
function measureSolidGlyphAnchor(layout: TargetLayoutMetrics): GlyphAnchor {
  const {
    width,
    height,
    cx,
    cy,
    baselineY,
    fontSize,
    letterSpacingPx,
    strokeWidth,
  } = layout;

  // Fallback anchor (solid left curve of uppercase 'G' in "CeyGo")
  let bestPx = cx + fontSize * 0.32;
  let bestPy = cy;
  let bestRadius = fontSize * 0.062;

  try {
    const resolvedFamily =
      typeof window !== "undefined" && document.body
        ? window.getComputedStyle(document.body).fontFamily ||
          '"Manrope", "Plus Jakarta Sans", sans-serif'
        : '"Manrope", "Plus Jakarta Sans", sans-serif';

    const sampleScale = 0.5;
    const boxW = Math.max(64, Math.ceil(fontSize * 4.0 * sampleScale));
    const boxH = Math.max(48, Math.ceil(fontSize * 1.6 * sampleScale));
    const canvas = document.createElement("canvas");
    canvas.width = boxW;
    canvas.height = boxH;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    if (ctx) {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, boxW, boxH);

      const localCx = boxW / 2;
      const localCy = boxH / 2;
      const baselineOffsetFromCy = baselineY - cy;
      const localBaselineY = localCy + baselineOffsetFromCy * sampleScale;
      const scaledFont = fontSize * sampleScale;
      const scaledStroke = strokeWidth * sampleScale;
      const scaledTracking = letterSpacingPx * sampleScale;

      ctx.font = `800 ${scaledFont}px ${resolvedFamily}`;
      if ("letterSpacing" in ctx) {
        (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
          `${scaledTracking}px`;
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.lineJoin = "round";
      ctx.lineWidth = scaledStroke;
      ctx.strokeStyle = "#ffffff";
      ctx.fillStyle = "#ffffff";
      ctx.strokeText("CeyGo", localCx, localBaselineY);
      ctx.fillText("CeyGo", localCx, localBaselineY);

      const imgData = ctx.getImageData(0, 0, boxW, boxH).data;
      const dist = new Float32Array(boxW * boxH);
      const INF = 1e6;

      for (let i = 0; i < boxW * boxH; i++) {
        dist[i] = imgData[i * 4] > 210 ? INF : 0;
      }

      // Forward chamfer distance pass
      for (let y = 0; y < boxH; y++) {
        for (let x = 0; x < boxW; x++) {
          const idx = y * boxW + x;
          if (dist[idx] === 0) continue;
          let d = dist[idx];
          if (x === 0 || y === 0 || x === boxW - 1 || y === boxH - 1) {
            d = 1;
          } else {
            d = Math.min(
              d,
              dist[idx - 1] + 1,
              dist[idx - boxW] + 1,
              dist[idx - boxW - 1] + 1.4142,
              dist[idx - boxW + 1] + 1.4142
            );
          }
          dist[idx] = d;
        }
      }

      // Backward chamfer pass + interior stroke selection
      let bestScore = -1;
      let foundX = localCx;
      let foundY = localCy;
      let foundDist = 0;

      for (let y = boxH - 2; y >= 1; y--) {
        for (let x = boxW - 2; x >= 1; x--) {
          const idx = y * boxW + x;
          if (dist[idx] === 0) continue;
          const d = Math.min(
            dist[idx],
            dist[idx + 1] + 1,
            dist[idx + boxW] + 1,
            dist[idx + boxW + 1] + 1.4142,
            dist[idx + boxW - 1] + 1.4142
          );
          dist[idx] = d;

          const centerPenalty = Math.hypot(x - localCx, y - localCy) * 0.035;
          const score = d - centerPenalty;
          if (d >= 2.5 && score > bestScore) {
            bestScore = score;
            foundX = x;
            foundY = y;
            foundDist = d;
          }
        }
      }

      if (foundDist >= 2.5) {
        bestPx = cx + (foundX - localCx) / sampleScale;
        bestPy = cy + (foundY - localCy) / sampleScale;
        bestRadius = foundDist / sampleScale;
      }
    }
  } catch {
    // Fallback metrics remain active
  }

  const maxCornerDist = Math.hypot(
    Math.max(cx, width - cx),
    Math.max(cy, height - cy)
  );
  // 1.38x safety margin guarantees the solid ink disk covers all 4 viewport corners on mobile & desktop
  const initialScale = Math.min(
    130,
    Math.max(32, (maxCornerDist / Math.max(bestRadius, 3.5)) * 1.38)
  );

  return {
    width,
    height,
    cx,
    cy,
    baselineY,
    fontSize,
    letterSpacingPx,
    strokeWidth,
    px: bestPx,
    py: bestPy,
    initialScale,
  };
}

export const BrandTextMask = forwardRef<BrandTextMaskHandle, BrandTextMaskProps>(
  function BrandTextMask({ measureTarget }, ref) {
    const rawId = useId();
    const maskId = `ceygo-luminance-mask-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

    const containerRef = useRef<HTMLDivElement | null>(null);
    const svgRef = useRef<SVGSVGElement | null>(null);
    const maskGroupRef = useRef<SVGGElement | null>(null);
    const whiteTextRef = useRef<SVGTextElement | null>(null);

    const anchorRef = useRef<GlyphAnchor | null>(null);
    const progressRef = useRef(0);
    const whiteOpacityRef = useRef(0);
    const maskOpacityRef = useRef(0);

    const [metrics, setMetrics] = useState<GlyphAnchor>(() => ({
      width: 1440,
      height: 900,
      cx: 720,
      cy: 342,
      baselineY: 400,
      fontSize: 180,
      letterSpacingPx: -5.4,
      strokeWidth: 3.2,
      px: 780,
      py: 342,
      initialScale: 45,
    }));

    const syncDomFromRefs = useCallback((anchor: GlyphAnchor) => {
      const svg = svgRef.current;
      const group = maskGroupRef.current;
      const whiteText = whiteTextRef.current;

      if (svg) {
        const mo = maskOpacityRef.current;
        svg.style.opacity = String(mo);
        svg.style.visibility = mo <= 0.001 ? "hidden" : "visible";
      }

      if (whiteText) {
        whiteText.style.opacity = String(whiteOpacityRef.current);
      }

      if (group) {
        const clamped = Math.min(1, Math.max(0, progressRef.current));
        if (clamped >= 0.9999) {
          group.setAttribute("transform", "matrix(1 0 0 1 0 0)");
        } else {
          const scale = Math.pow(anchor.initialScale, 1 - clamped);
          const viewCenterX = anchor.width / 2;
          const viewCenterY = anchor.height / 2;
          const screenX = viewCenterX + (anchor.px - viewCenterX) * clamped;
          const screenY = viewCenterY + (anchor.py - viewCenterY) * clamped;
          const tx = screenX - scale * anchor.px;
          const ty = screenY - scale * anchor.py;
          group.setAttribute(
            "transform",
            `matrix(${scale.toFixed(4)} 0 0 ${scale.toFixed(4)} ${tx.toFixed(2)} ${ty.toFixed(2)})`
          );
        }
      }
    }, []);

    const recomputeMetrics = useCallback(() => {
      const containerEl = containerRef.current;
      const cRect = containerEl?.getBoundingClientRect();
      const w = Math.max(
        Math.round(cRect?.width || window.innerWidth || 375),
        300
      );
      const h = Math.max(
        Math.round(cRect?.height || window.innerHeight || 667),
        360
      );

      const isMobile = w < 768;
      const fallbackFont = isMobile
        ? Math.min(110, Math.max(64, w * 0.22))
        : Math.min(210, Math.max(112, w * 0.15));

      let fontSize = fallbackFont;
      let letterSpacingPx = fontSize * (isMobile ? -0.04 : -0.03);
      let cx = w / 2;
      let cy = h * 0.38;
      let baselineY = cy + fontSize * 0.32;

      const target = measureTarget?.();
      if (cRect && target?.heading) {
        const hRect = target.heading.getBoundingClientRect();
        const cs = window.getComputedStyle(target.heading);
        const parsedSize = parseFloat(cs.fontSize);
        if (Number.isFinite(parsedSize) && parsedSize > 20) {
          fontSize = parsedSize;
        }
        const parsedTracking = parseFloat(cs.letterSpacing);
        if (Number.isFinite(parsedTracking)) {
          letterSpacingPx = parsedTracking;
        }
        if (hRect.width > 0 && hRect.height > 0) {
          cx = hRect.left - cRect.left + hRect.width / 2;
          cy = hRect.top - cRect.top + hRect.height / 2;
          baselineY = cy + fontSize * 0.32;
        }
        if (target.baselineProbe) {
          const pRect = target.baselineProbe.getBoundingClientRect();
          if (pRect.top > 0 || cRect.top !== 0) {
            baselineY = pRect.top - cRect.top;
          }
        }
      }

      const strokeWidth = Math.max(1.2, fontSize * 0.018);

      const measured = measureSolidGlyphAnchor({
        width: w,
        height: h,
        cx,
        cy,
        baselineY,
        fontSize,
        letterSpacingPx,
        strokeWidth,
      });

      anchorRef.current = measured;
      setMetrics(measured);
      syncDomFromRefs(measured);
      return measured;
    }, [measureTarget, syncDomFromRefs]);

    useLayoutEffect(() => {
      syncDomFromRefs(anchorRef.current ?? metrics);
    }, [metrics, syncDomFromRefs]);

    useEffect(() => {
      let active = true;
      const init = async () => {
        if (typeof document !== "undefined" && document.fonts?.ready) {
          try {
            await document.fonts.ready;
          } catch {
            // ignore
          }
        }
        if (active) {
          recomputeMetrics();
        }
      };
      void init();

      const onResize = () => {
        recomputeMetrics();
      };
      window.addEventListener("resize", onResize, { passive: true });
      window.addEventListener("orientationchange", onResize, { passive: true });
      window.visualViewport?.addEventListener("resize", onResize, {
        passive: true,
      });

      return () => {
        active = false;
        window.removeEventListener("resize", onResize);
        window.removeEventListener("orientationchange", onResize);
        window.visualViewport?.removeEventListener("resize", onResize);
      };
    }, [recomputeMetrics]);

    useImperativeHandle(
      ref,
      () => ({
        prepare: async () => {
          if (typeof document !== "undefined" && document.fonts?.ready) {
            try {
              await document.fonts.ready;
            } catch {
              // ignore
            }
          }
          return recomputeMetrics();
        },
        setZoomProgress: (u: number) => {
          progressRef.current = Math.min(1, Math.max(0, u));
          const anchor = anchorRef.current ?? recomputeMetrics();
          syncDomFromRefs(anchor);
        },
        setWhiteFillOpacity: (opacity: number) => {
          whiteOpacityRef.current = Math.min(1, Math.max(0, opacity));
          if (whiteTextRef.current) {
            whiteTextRef.current.style.opacity = String(whiteOpacityRef.current);
          }
        },
        setMaskLayerOpacity: (opacity: number) => {
          maskOpacityRef.current = Math.min(1, Math.max(0, opacity));
          if (svgRef.current) {
            svgRef.current.style.opacity = String(maskOpacityRef.current);
            svgRef.current.style.visibility =
              maskOpacityRef.current <= 0.001 ? "hidden" : "visible";
          }
        },
      }),
      [recomputeMetrics, syncDomFromRefs]
    );

    const { width, height, cx, baselineY, fontSize, letterSpacingPx, strokeWidth } =
      metrics;

    const sharedTextStyle: React.CSSProperties = {
      fontFamily: 'var(--font-manrope), "Manrope", "Plus Jakarta Sans", sans-serif',
      fontWeight: 800,
      fontSize: `${fontSize}px`,
      letterSpacing: `${letterSpacingPx}px`,
      paintOrder: "stroke fill",
      strokeLinejoin: "round",
    };

    return (
      <div
        ref={containerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          preserveAspectRatio="none"
          className="block h-full w-full"
        >
          <defs>
            <mask
              id={maskId}
              maskUnits="userSpaceOnUse"
              maskContentUnits="userSpaceOnUse"
              x={0}
              y={0}
              width={width}
              height={height}
              style={{ maskType: "luminance" }}
            >
              {/* White luminance = opaque black overlay outside letters */}
              <rect x={0} y={0} width={width} height={height} fill="#ffffff" />
              {/* Black luminance = transparent letter cutout revealing live hero background */}
              <g ref={maskGroupRef}>
                <text
                  x={cx}
                  y={baselineY}
                  textAnchor="middle"
                  fill="#000000"
                  stroke="#000000"
                  strokeWidth={strokeWidth}
                  style={sharedTextStyle}
                >
                  CeyGo
                </text>
              </g>
            </mask>
          </defs>

          {/* Pure black overlay masked by the animated "CeyGo" letterforms */}
          <rect
            x={0}
            y={0}
            width={width}
            height={height}
            fill="#000000"
            mask={`url(#${maskId})`}
          />

          {/* Pixel-aligned solid white SVG "CeyGo" wordmark during fill transition */}
          <text
            ref={whiteTextRef}
            x={cx}
            y={baselineY}
            textAnchor="middle"
            fill="#ffffff"
            stroke="#ffffff"
            strokeWidth={strokeWidth}
            style={sharedTextStyle}
          >
            CeyGo
          </text>
        </svg>
      </div>
    );
  }
);
