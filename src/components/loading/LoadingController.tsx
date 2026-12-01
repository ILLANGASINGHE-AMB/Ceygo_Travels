"use client";

import {
  heroBackgroundController,
  preloadAndDecodeHeroImage,
} from "@/lib/hero-background-controller";
import { introLoaderController } from "@/lib/intro-loader-controller";

/**
 * Session-aware LoadingController:
 * - Plays the Cinematic Brand Orbit Loader once on initial website entry (and on
 *   explicit full browser reload), while never replaying during client-side SPA
 *   navigation (`/tours`, `/about`, `Home`, CeyGo logo click, gallery filters, or forms).
 * - Preloads & decodes the shared non-repeating hero photograph and waits for fonts
 *   while reporting real milestone progress (with a safe fallback timeout if an asset fails).
 */
export function hasShownSessionBrandLoader(): boolean {
  return introLoaderController.hasCompletedSession();
}

export function markSessionBrandLoaderComplete(): void {
  introLoaderController.setCameraScale(1);
}

export function prepareEssentialWebsiteAssets(
  isHomeEntry: boolean,
  onProgress: (fraction: number) => void
): Promise<void> {
  if (typeof window === "undefined") {
    onProgress(1);
    return Promise.resolve();
  }

  let completedTasks = 0;
  const totalTasks = isHomeEntry ? 2 : 1;

  const bump = () => {
    completedTasks += 1;
    onProgress(Math.min(1, completedTasks / totalTasks));
  };

  onProgress(0.18);

  const fontTask =
    typeof document !== "undefined" && document.fonts?.ready
      ? document.fonts.ready
          .then(() => {
            bump();
          })
          .catch(() => {
            bump();
          })
      : Promise.resolve().then(bump);

  const tasks: Promise<void>[] = [fontTask];

  if (isHomeEntry) {
    const selectedSlide = heroBackgroundController.acquireSharedIntroSlide();
    const heroTask = preloadAndDecodeHeroImage(selectedSlide.src)
      .then(() => {
        bump();
      })
      .catch(() => {
        bump();
      });
    tasks.push(heroTask);
  }

  // Safe 3500ms fallback so slow/failed network assets never trap the visitor
  return Promise.race([
    Promise.all(tasks).then(() => {
      onProgress(1);
    }),
    new Promise<void>((resolve) => {
      window.setTimeout(() => {
        onProgress(1);
        resolve();
      }, 3500);
    }),
  ]);
}
