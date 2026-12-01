"use client";

import { BrandLoader } from "@/components/loading/BrandLoader";

interface SplashLoaderProps {
  logoUrl?: string;
  brandName?: string;
  tagline?: string;
}

export function SplashLoader({ brandName = "CeyGo Travels" }: SplashLoaderProps) {
  return <BrandLoader brandName={brandName} />;
}
