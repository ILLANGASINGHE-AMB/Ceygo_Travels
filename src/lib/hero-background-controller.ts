import type { HeroSlideData } from "@/components/transitions/types";

export const HERO_BACKGROUND_STORAGE_KEY = "ceygo_last_hero_bg_id";

/**
 * Centralized Sri Lankan destination background collection.
 * Additional optimized WebP/AVIF scenes can be appended here without
 * modifying the slideshow or text-mask transition architecture.
 */
export const HERO_BACKGROUND_ASSETS: HeroSlideData[] = [
  {
    id: "beach",
    src: "/images/hero/beach.webp",
    alt: "Top-down aerial view of a Sri Lankan golden sand beach meeting turquoise ocean waves",
    objectPosition: "50% 100%",
    overlayGradient:
      "linear-gradient(to bottom, rgba(4, 61, 77, 0.22) 0%, rgba(4, 61, 77, 0.30) 48%, rgba(4, 61, 77, 0.54) 100%)",
  },
  {
    id: "nine-arch-bridge",
    src: "/images/hero/nine-arch-bridge.webp",
    alt: "Nine Arch Bridge in Ella with the iconic blue Sri Lankan highland train",
    objectPosition: "55% 58%",
    overlayGradient:
      "linear-gradient(to bottom, rgba(4, 34, 42, 0.40) 0%, rgba(4, 34, 42, 0.34) 46%, rgba(4, 34, 42, 0.58) 100%)",
  },
  {
    id: "wildlife",
    src: "/images/hero/wildlife.webp?v=3",
    alt: "Aerial view of a scenic Sri Lankan emerald mountain ridge road disappearing into misty clouds",
    objectPosition: "50% 55%",
    overlayGradient:
      "linear-gradient(to bottom, rgba(4, 38, 46, 0.38) 0%, rgba(4, 36, 40, 0.32) 48%, rgba(4, 28, 32, 0.56) 100%)",
  },
  {
    id: "sigiriya",
    src: "/images/hero/sigiriya.webp",
    alt: "Sigiriya Rock Fortress rising above emerald jungle at golden sunrise",
    objectPosition: "50% 48%",
    overlayGradient:
      "linear-gradient(to bottom, rgba(14, 28, 36, 0.36) 0%, rgba(8, 28, 36, 0.34) 48%, rgba(4, 30, 38, 0.58) 100%)",
  },
];

const decodedCache = new Set<string>();

export function isHeroImageDecoded(src: string): boolean {
  return decodedCache.has(src);
}

export function preloadAndDecodeHeroImage(src: string): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (decodedCache.has(src)) return Promise.resolve();

  return new Promise((resolve) => {
    const done = () => {
      decodedCache.add(src);
      resolve();
    };

    const img = new window.Image();
    img.src = src;
    if (img.complete) {
      if (typeof img.decode === "function") {
        img.decode().then(done).catch(done);
      } else {
        done();
      }
      return;
    }
    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().then(done).catch(done);
      } else {
        done();
      }
    };
    img.onerror = () => resolve();
  });
}

function readStoredLastId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(HERO_BACKGROUND_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStoredLastId(id: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(HERO_BACKGROUND_STORAGE_KEY, id);
  } catch {
    // Ignore private-mode / quota storage errors gracefully
  }
}

function createShuffledBag(
  assets: HeroSlideData[],
  avoidFirstId: string | null
): HeroSlideData[] {
  const copy = [...assets];
  // Fisher-Yates shuffle
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }

  // Guarantee the first item of the new bag never repeats the final item of the previous bag
  if (avoidFirstId && copy.length > 1 && copy[0].id === avoidFirstId) {
    const swapIdx = 1 + Math.floor(Math.random() * (copy.length - 1));
    const tmp = copy[0];
    copy[0] = copy[swapIdx];
    copy[swapIdx] = tmp;
  }

  return copy;
}

class HeroBackgroundController {
  private currentSlide: HeroSlideData | null = null;
  private previousSlide: HeroSlideData | null = null;
  private shuffledQueue: HeroSlideData[] = [];
  private lastDisplayedId: string | null = null;
  private pendingIntroSlide: HeroSlideData | null = null;

  private ensureQueue(avoidFirstId: string | null): void {
    if (this.shuffledQueue.length === 0) {
      this.shuffledQueue = createShuffledBag(
        HERO_BACKGROUND_ASSETS,
        avoidFirstId
      );
    }
  }

  /**
   * Reserves and returns the non-repeating initial hero slide for the
   * "Your Window to the World" loader so both SplashLoader and HeroSlideshow
   * share the exact same background asset on initial website entry.
   */
  public acquireSharedIntroSlide(): HeroSlideData {
    if (this.pendingIntroSlide) {
      return this.pendingIntroSlide;
    }
    if (this.currentSlide) {
      this.pendingIntroSlide = this.currentSlide;
      return this.currentSlide;
    }
    const selected = this.selectFreshEntrySlide();
    this.pendingIntroSlide = selected;
    return selected;
  }

  /**
   * Called by HeroSlideshow on mount: consumes the shared intro slide if one
   * was reserved for the initial website entry, otherwise selects a fresh
   * non-repeating slide (e.g. when returning to "/" from another route).
   */
  public consumeSharedIntroSlideOrSelectFresh(): HeroSlideData {
    if (this.pendingIntroSlide) {
      const shared = this.pendingIntroSlide;
      this.pendingIntroSlide = null;
      return shared;
    }
    return this.selectFreshEntrySlide();
  }

  /**
   * Selects a fresh initial slide when the homepage loads, refreshes,
   * or remounts after navigating back from another route.
   * Excludes the previously displayed slide from memory and localStorage.
   */
  public selectFreshEntrySlide(): HeroSlideData {
    const storedId = readStoredLastId();
    const excludeId = this.currentSlide?.id || this.lastDisplayedId || storedId;

    this.ensureQueue(excludeId);

    // If the front of an existing queue happens to match excludeId, rotate/swap it
    if (
      excludeId &&
      HERO_BACKGROUND_ASSETS.length > 1 &&
      this.shuffledQueue[0]?.id === excludeId
    ) {
      const altIdx = this.shuffledQueue.findIndex((s) => s.id !== excludeId);
      if (altIdx > 0) {
        const [picked] = this.shuffledQueue.splice(altIdx, 1);
        this.shuffledQueue.unshift(picked);
      } else {
        this.shuffledQueue = createShuffledBag(HERO_BACKGROUND_ASSETS, excludeId);
      }
    }

    const next = this.shuffledQueue.shift() ?? HERO_BACKGROUND_ASSETS[0];
    this.previousSlide = this.currentSlide;
    this.currentSlide = next;
    this.lastDisplayedId = next.id;
    writeStoredLastId(next.id);

    // Ensure upcoming slide is ready and speculatively preload it
    this.ensureQueue(next.id);
    const upcoming = this.shuffledQueue[0];
    if (upcoming) {
      void preloadAndDecodeHeroImage(upcoming.src);
    }

    return next;
  }

  /**
   * Advances to the next non-repeating slide in the shuffled queue.
   */
  public consumeNextSlide(extraExcludeId?: string | null): HeroSlideData {
    const excludeIds = new Set<string>();
    if (this.currentSlide?.id) excludeIds.add(this.currentSlide.id);
    if (this.lastDisplayedId) excludeIds.add(this.lastDisplayedId);
    if (extraExcludeId) excludeIds.add(extraExcludeId);

    this.ensureQueue(this.currentSlide?.id ?? this.lastDisplayedId);

    if (HERO_BACKGROUND_ASSETS.length > 1) {
      const validIdx = this.shuffledQueue.findIndex(
        (s) => !excludeIds.has(s.id)
      );
      if (validIdx > 0) {
        const [picked] = this.shuffledQueue.splice(validIdx, 1);
        this.shuffledQueue.unshift(picked);
      } else if (validIdx === -1) {
        const primaryAvoid =
          extraExcludeId || this.currentSlide?.id || this.lastDisplayedId;
        this.shuffledQueue = createShuffledBag(
          HERO_BACKGROUND_ASSETS,
          primaryAvoid
        );
      }
    }

    const next = this.shuffledQueue.shift() ?? HERO_BACKGROUND_ASSETS[0];
    this.previousSlide = this.currentSlide;
    this.currentSlide = next;
    this.lastDisplayedId = next.id;
    writeStoredLastId(next.id);

    this.ensureQueue(next.id);
    const upcoming = this.shuffledQueue[0];
    if (upcoming) {
      void preloadAndDecodeHeroImage(upcoming.src);
    }

    return next;
  }

  public getCurrentSlide(): HeroSlideData | null {
    return this.currentSlide;
  }

  public getPreviousSlide(): HeroSlideData | null {
    return this.previousSlide;
  }

  public peekUpcomingSlide(): HeroSlideData {
    this.ensureQueue(this.currentSlide?.id ?? this.lastDisplayedId);
    return this.shuffledQueue[0] ?? HERO_BACKGROUND_ASSETS[0];
  }
}

export const heroBackgroundController = new HeroBackgroundController();
