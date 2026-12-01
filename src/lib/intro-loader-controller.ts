export type IntroStage =
  | "PREPARING"
  | "DEPARTURE"
  | "WINDOW_REVEAL"
  | "WINDOW_EXPANSION"
  | "HERO_REVEAL"
  | "COMPLETE";

type StageListener = (stage: IntroStage) => void;
type CameraScaleListener = (scale: number) => void;

/**
 * Coordinates the "Your Window to the World" initial loading timeline with
 * SiteHeader, HeroSection, and HeroSlideshow without per-frame React re-renders
 * and without interfering with the Begin Your Journey text-mask controller.
 */
class IntroLoaderController {
  private stage: IntroStage = "PREPARING";
  private sessionCompleted = false;
  private cameraScale = 1;
  private stageListeners = new Set<StageListener>();
  private scaleListeners = new Set<CameraScaleListener>();

  public getStage(): IntroStage {
    return this.sessionCompleted ? "COMPLETE" : this.stage;
  }

  public hasCompletedSession(): boolean {
    return this.sessionCompleted;
  }

  public getCameraScale(): number {
    return this.cameraScale;
  }

  public setStage(next: IntroStage): void {
    if (this.stage === next && next !== "COMPLETE") return;
    this.stage = next;
    if (next === "COMPLETE") {
      this.sessionCompleted = true;
    }
    for (const listener of this.stageListeners) {
      listener(next);
    }
  }

  public setCameraScale(scale: number): void {
    this.cameraScale = scale;
    for (const listener of this.scaleListeners) {
      listener(scale);
    }
  }

  public markImmediateComplete(): void {
    this.cameraScale = 1;
    this.sessionCompleted = true;
    this.stage = "COMPLETE";
    for (const listener of this.scaleListeners) {
      listener(1);
    }
    for (const listener of this.stageListeners) {
      listener("COMPLETE");
    }
  }

  public subscribeStage(listener: StageListener): () => void {
    this.stageListeners.add(listener);
    return () => {
      this.stageListeners.delete(listener);
    };
  }

  public subscribeCameraScale(listener: CameraScaleListener): () => void {
    this.scaleListeners.add(listener);
    return () => {
      this.scaleListeners.delete(listener);
    };
  }
}

export const introLoaderController = new IntroLoaderController();
