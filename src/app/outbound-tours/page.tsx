import Link from "next/link";
import type { Metadata } from "next";
import { ChevronRight, Globe2, Plane } from "lucide-react";
import { getDatabase } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { OutboundTourForm } from "@/components/OutboundTourForm";
import { Reveal } from "@/components/Reveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Outbound Tours",
  description:
    "Plan international outbound holidays from Sri Lanka and worldwide with CeyGo Travels. Choose your destination country, dates, and group size to send a tour query.",
};

const POPULAR_OUTBOUND = [
  { flag: "🇦🇪", name: "Dubai & UAE" },
  { flag: "🇸🇬", name: "Singapore" },
  { flag: "🇲🇾", name: "Malaysia" },
  { flag: "🇹🇭", name: "Thailand" },
  { flag: "🇲🇻", name: "Maldives" },
  { flag: "🇯🇵", name: "Japan" },
  { flag: "🇨🇭", name: "Switzerland" },
  { flag: "🇹🇷", name: "Turkey" },
  { flag: "🇬🇧", name: "United Kingdom" },
  { flag: "🇦🇺", name: "Australia" },
];

export default async function OutboundToursPage() {
  const db = await getDatabase();
  const copy = db.settings.pageCopy.outbound;

  return (
    <PublicShell settings={db.settings}>
      {/* Page Hero Banner */}
      <section className="relative overflow-hidden bg-[#00233e] pb-20 pt-36 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-bg.png"
          alt="International outbound holiday travel"
          className="animate-ceygo-kenburns absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#00233e]/80 via-[#003259]/75 to-[#00233e]/95" />

        <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="animate-ceygo-hero-1 mb-4 flex items-center gap-1.5 text-xs font-semibold text-sky-200"
          >
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-white">Outbound Tours</span>
          </nav>

          <span className="animate-ceygo-hero-1 inline-flex items-center gap-1.5 rounded-full bg-sky-400/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-sky-200 ring-1 ring-sky-300/30">
            <Plane className="h-3.5 w-3.5" />
            {copy.heroBadge}
          </span>

          <h1 className="animate-ceygo-hero-2 mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
            {copy.heroTitle}
          </h1>

          <p className="animate-ceygo-hero-3 mt-4 max-w-2xl text-base text-sky-100 sm:text-lg">
            {copy.heroSubtitle}
          </p>

          {/* Popular Outbound Destination Badges */}
          <div className="animate-ceygo-hero-4 mt-7 flex flex-wrap gap-2">
            {POPULAR_OUTBOUND.map((dest) => (
              <span
                key={dest.name}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-sky-50 backdrop-blur-sm"
              >
                <span>{dest.flag}</span>
                <span>{dest.name}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Main Outbound Tour Query Form Section */}
      <section className="bg-[#f4f9fc] py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Reveal className="relative z-30">
            <OutboundTourForm />
          </Reveal>

          <Reveal delay={120} className="relative z-10">
            <div className="mt-12 grid gap-5 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <Globe2 className="h-6 w-6 text-[#00a8f3]" />
                <h3 className="mt-3 text-sm font-extrabold text-[#002b4d]">
                  {copy.card1Title}
                </h3>
                <p className="mt-1 text-xs text-slate-600">{copy.card1Desc}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <Plane className="h-6 w-6 text-[#00a8f3]" />
                <h3 className="mt-3 text-sm font-extrabold text-[#002b4d]">
                  {copy.card2Title}
                </h3>
                <p className="mt-1 text-xs text-slate-600">{copy.card2Desc}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <Globe2 className="h-6 w-6 text-[#00a8f3]" />
                <h3 className="mt-3 text-sm font-extrabold text-[#002b4d]">
                  {copy.card3Title}
                </h3>
                <p className="mt-1 text-xs text-slate-600">{copy.card3Desc}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </PublicShell>
  );
}
