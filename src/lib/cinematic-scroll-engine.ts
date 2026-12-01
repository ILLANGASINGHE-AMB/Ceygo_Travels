/**
 * Coordinated 60 FPS Scroll & Parallax Engine for CeyGo Travels.
 * - Uses ONE passive scroll listener and ONE coalesced requestAnimationFrame loop.
 * - Caches element document offsets outside animation frames (zero layout thrashing).
 * - Refreshes cached bounds on resize, orientationchange, and "ceygo:layout-refresh" (e.g. FAQ toggle).
 * - Pauses when tab is hidden and respects prefers-reduced-motion.
 */

export interface ScrollFrameContext {
  scrollY: number;
  vw: number;
  vh: number;
  elementTopDocY: number;
  elementHeight: number;
  /** Viewport progress: -1 when just below viewport bottom, 0 when centered, +1 when just above viewport top */
  centerProgress: number;
  /** Responsive parallax scale factor: 1 on desktop, ~0.58 on tablet, ~0.38 on mobile, 0 if reduced motion */
  intensity: number;
}

type SubscriberCallback = (ctx: ScrollFrameContext) => void;

interface SubscriberEntry {
  element: HTMLElement;
  callback: SubscriberCallback;
  topDocY: number;
  height: number;
  alwaysActive: boolean;
}

class CinematicScrollEngine {
  private subscribers = new Set<SubscriberEntry>();
  private rafId: number | null = null;
  private resizeTimer: number | null = null;
  private listening = false;
  private isTabVisible = true;

  private vw = 1440;
  private vh = 900;

  private isReducedMotionExplicit(): boolean {
    return (
      typeof document !== "undefined" &&
      document.documentElement.dataset.reducedMotion === "true"
    );
  }

  private getIntensity(vw: number): number {
    if (this.isReducedMotionExplicit()) return 0;
    if (vw >= 1024) return 1;
    if (vw >= 768) return 0.62;
    return 0.4;
  }

  private measureEntry(entry: SubscriberEntry, scrollY: number): void {
    const rect = entry.element.getBoundingClientRect();
    entry.topDocY = rect.top + scrollY;
    entry.height = Math.max(1, rect.height);
  }

  public refreshMeasurements = (): void => {
    if (typeof window === "undefined") return;
    this.vw = Math.max(320, window.innerWidth);
    this.vh = Math.max(360, window.innerHeight);
    const scrollY = window.scrollY;
    for (const entry of this.subscribers) {
      this.measureEntry(entry, scrollY);
    }
    this.scheduleFrame();
  };

  private onScroll = (): void => {
    if (!this.isTabVisible) return;
    this.scheduleFrame();
  };

  private onResize = (): void => {
    if (this.resizeTimer !== null) {
      window.clearTimeout(this.resizeTimer);
    }
    this.resizeTimer = window.setTimeout(() => {
      this.resizeTimer = null;
      this.refreshMeasurements();
    }, 90);
  };

  private onVisibilityChange = (): void => {
    this.isTabVisible = document.visibilityState === "visible";
    if (this.isTabVisible) {
      this.refreshMeasurements();
    }
  };

  private scheduleFrame(): void {
    if (this.rafId !== null || typeof window === "undefined") return;
    this.rafId = window.requestAnimationFrame(this.runFrame);
  }

  private runFrame = (): void => {
    this.rafId = null;
    if (typeof window === "undefined" || !this.isTabVisible) return;

    const scrollY = window.scrollY;
    const vw = this.vw;
    const vh = this.vh;
    const intensity = this.getIntensity(vw);
    const viewportMid = scrollY + vh * 0.5;
    const buffer = 280;

    for (const entry of this.subscribers) {
      const elTop = entry.topDocY;
      const elBottom = elTop + entry.height;

      // Skip off-screen elements unless marked alwaysActive
      if (
        !entry.alwaysActive &&
        (elBottom < scrollY - buffer || elTop > scrollY + vh + buffer)
      ) {
        continue;
      }

      const elMid = elTop + entry.height * 0.5;
      const halfSpan = Math.max(1, (vh + entry.height) * 0.5);
      const centerProgress = Math.max(
        -1.25,
        Math.min(1.25, (viewportMid - elMid) / halfSpan)
      );

      entry.callback({
        scrollY,
        vw,
        vh,
        elementTopDocY: elTop,
        elementHeight: entry.height,
        centerProgress,
        intensity,
      });
    }
  };

  private attachGlobalListeners(): void {
    if (this.listening || typeof window === "undefined") return;
    this.listening = true;

    this.vw = Math.max(320, window.innerWidth);
    this.vh = Math.max(360, window.innerHeight);
    this.isTabVisible = document.visibilityState === "visible";

    window.addEventListener("scroll", this.onScroll, { passive: true });
    window.addEventListener("resize", this.onResize, { passive: true });
    window.addEventListener("orientationchange", this.onResize, {
      passive: true,
    });
    window.addEventListener("ceygo:layout-refresh", this.refreshMeasurements);
    document.addEventListener("visibilitychange", this.onVisibilityChange);
  }

  private detachGlobalListeners(): void {
    if (!this.listening || typeof window === "undefined") return;
    this.listening = false;

    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.resizeTimer !== null) {
      window.clearTimeout(this.resizeTimer);
      this.resizeTimer = null;
    }

    window.removeEventListener("scroll", this.onScroll);
    window.removeEventListener("resize", this.onResize);
    window.removeEventListener("orientationchange", this.onResize);
    window.removeEventListener(
      "ceygo:layout-refresh",
      this.refreshMeasurements
    );
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
  }

  public subscribe(
    element: HTMLElement,
    callback: SubscriberCallback,
    options?: { alwaysActive?: boolean }
  ): () => void {
    if (typeof window === "undefined") return () => {};

    this.attachGlobalListeners();
    const scrollY = window.scrollY;
    const entry: SubscriberEntry = {
      element,
      callback,
      topDocY: 0,
      height: 1,
      alwaysActive: Boolean(options?.alwaysActive),
    };
    this.measureEntry(entry, scrollY);
    this.subscribers.add(entry);
    this.scheduleFrame();

    return () => {
      this.subscribers.delete(entry);
      if (this.subscribers.size === 0) {
        this.detachGlobalListeners();
      }
    };
  }
}

export const cinematicScrollEngine = new CinematicScrollEngine();
