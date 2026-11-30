import Link from "next/link";
import type { Metadata } from "next";
import { ChevronRight, Sparkles } from "lucide-react";
import { getDatabase } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { TailorMadeBuilder } from "@/components/TailorMadeBuilder";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tailor Made Tours",
  description:
    "Design your custom Sri Lanka itinerary with CeyGo Travels. Choose dates, group size, interests, hotels, budget, and dream activities.",
};

export default async function TailorMadePage() {
  const db = await getDatabase();
  const copy = db.settings.pageCopy.tailorMade;

  return (
    <PublicShell settings={db.settings}>
      <section className="relative overflow-hidden bg-[#00233e] pb-20 pt-36 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/tours/ella-train.jpg"
          alt="Tailor made Sri Lanka mountain journey"
          className="animate-ceygo-kenburns absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#00233e]/80 via-[#002d52]/75 to-[#00233e]/95" />
        <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="animate-ceygo-hero-1 mb-4 flex items-center gap-1.5 text-xs font-semibold text-sky-200"
          >
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-white">Tailor Made Tours</span>
          </nav>
          <span className="animate-ceygo-hero-1 inline-flex items-center gap-1.5 rounded-full bg-sky-400/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-sky-200">
            <Sparkles className="h-3.5 w-3.5" />
            {copy.heroBadge}
          </span>
          <h1 className="animate-ceygo-hero-2 mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
            {copy.heroTitle}
          </h1>
          <p className="animate-ceygo-hero-3 mt-4 max-w-2xl text-base text-sky-100 sm:text-lg">
            {copy.heroSubtitle}
          </p>
        </div>
      </section>

      <section className="bg-[#f4f9fc] py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <TailorMadeBuilder />
        </div>
      </section>
    </PublicShell>
  );
}
