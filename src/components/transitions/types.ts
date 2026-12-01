export type TransitionState =
  | "HOME_IDLE"
  | "HERO_EXIT"
  | "MASK_ZOOM_OUT"
  | "BRAND_FILL_TRANSITION"
  | "BRAND_CONTENT_REVEAL"
  | "BRAND_IDLE"
  | "RETURNING_HOME";

export interface HeroSlideData {
  id: string;
  src: string;
  alt: string;
  objectPosition: string;
  overlayGradient: string;
}
