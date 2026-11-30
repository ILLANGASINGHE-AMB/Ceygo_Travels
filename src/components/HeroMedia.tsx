"use client";

import { useEffect, useRef, useState } from "react";

interface NetworkInformationLike {
  effectiveType?: string;
  downlink?: number;
  saveData?: boolean;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInformationLike;
  mozConnection?: NetworkInformationLike;
  webkitConnection?: NetworkInformationLike;
}

function getNetworkConnection(): NetworkInformationLike | undefined {
  if (typeof navigator === "undefined") return undefined;
  const nav = navigator as NavigatorWithConnection;
  return nav.connection || nav.mozConnection || nav.webkitConnection;
}

function isConnectionGoodForVideo(): boolean {
  if (typeof window === "undefined") return false;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return false;
  }

  const conn = getNetworkConnection();
  if (!conn) return true;

  if (conn.saveData) return false;

  const slowTypes = new Set(["slow-2g", "2g", "3g"]);
  if (conn.effectiveType && slowTypes.has(conn.effectiveType.toLowerCase())) {
    return false;
  }

  if (
    typeof conn.downlink === "number" &&
    conn.downlink > 0 &&
    conn.downlink < 1.5
  ) {
    return false;
  }

  return true;
}

interface HeroMediaProps {
  videoUrl?: string;
  fallbackImageUrl: string;
  alt: string;
}

export function HeroMedia({
  videoUrl,
  fallbackImageUrl,
  alt,
}: HeroMediaProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const stallTimerRef = useRef<number | null>(null);
  const startupTimerRef = useRef<number | null>(null);
  const playStartedRef = useRef(false);

  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [useFallbackOnly, setUseFallbackOnly] = useState(false);

  const clearTimers = () => {
    if (stallTimerRef.current !== null) {
      window.clearTimeout(stallTimerRef.current);
      stallTimerRef.current = null;
    }
    if (startupTimerRef.current !== null) {
      window.clearTimeout(startupTimerRef.current);
      startupTimerRef.current = null;
    }
  };

  useEffect(() => {
    playStartedRef.current = false;

    if (!videoUrl) {
      setShouldLoadVideo(false);
      setUseFallbackOnly(true);
      return;
    }

    const evaluateNetwork = () => {
      if (isConnectionGoodForVideo()) {
        setShouldLoadVideo(true);
      } else {
        setShouldLoadVideo(false);
        setVideoReady(false);
        setUseFallbackOnly(true);
      }
    };

    evaluateNetwork();

    const conn = getNetworkConnection();
    conn?.addEventListener?.("change", evaluateNetwork);

    return () => {
      conn?.removeEventListener?.("change", evaluateNetwork);
      clearTimers();
    };
  }, [videoUrl]);

  // Startup watchdog: if video hasn't buffered enough within 5s on a weak network, stay on fallback image
  useEffect(() => {
    if (!shouldLoadVideo || useFallbackOnly || videoReady) return;

    startupTimerRef.current = window.setTimeout(() => {
      const video = videoRef.current;
      if (!video || video.readyState < 3 || video.paused) {
        setVideoReady(false);
        setUseFallbackOnly(true);
      }
    }, 5000);

    return () => {
      if (startupTimerRef.current !== null) {
        window.clearTimeout(startupTimerRef.current);
        startupTimerRef.current = null;
      }
    };
  }, [shouldLoadVideo, useFallbackOnly, videoReady]);

  const handleCanPlayThrough = () => {
    const video = videoRef.current;
    if (!video || useFallbackOnly || playStartedRef.current) return;

    playStartedRef.current = true;
    if (video.paused) {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            clearTimers();
            setVideoReady(true);
          })
          .catch(() => {
            setVideoReady(false);
            setUseFallbackOnly(true);
          });
      } else {
        clearTimers();
        setVideoReady(true);
      }
    } else {
      clearTimers();
      setVideoReady(true);
    }
  };

  const handlePlaying = () => {
    clearTimers();
    setVideoReady(true);
  };

  const handleStall = () => {
    if (stallTimerRef.current !== null) return;
    stallTimerRef.current = window.setTimeout(() => {
      const video = videoRef.current;
      if (!video || video.readyState < 3) {
        setVideoReady(false);
        setUseFallbackOnly(true);
      }
    }, 3500);
  };

  const handleError = () => {
    clearTimers();
    setVideoReady(false);
    setUseFallbackOnly(true);
  };

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Rock-solid stationary still fallback image (no Ken Burns scale jump against video) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={fallbackImageUrl}
        alt={alt}
        className={`absolute inset-0 h-full w-full object-cover object-center ${
          videoReady && !useFallbackOnly ? "opacity-0" : "opacity-100"
        } transition-opacity duration-700`}
      />

      {/* Hardware-composited, jitter-free Hero Background Video */}
      {videoUrl && shouldLoadVideo && !useFallbackOnly && (
        <video
          ref={videoRef}
          src={videoUrl}
          poster={fallbackImageUrl}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          onCanPlay={handleCanPlayThrough}
          onCanPlayThrough={handleCanPlayThrough}
          onPlaying={handlePlaying}
          onStalled={handleStall}
          onError={handleError}
          aria-hidden="true"
          style={{
            transform: "translate3d(0, 0, 0)",
            backfaceVisibility: "hidden",
          }}
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
            videoReady ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}
