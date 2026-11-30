import Link from "next/link";
import type { Metadata } from "next";
import { ChevronRight, ShieldCheck, Car, Sparkles, ArrowRight } from "lucide-react";
import { getDatabase } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { ToursBrowser } from "@/components/ToursBrowser";
import { Reveal } from "@/components/Reveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Tours",
  description:
    "Explore private chauffeur-guided Sri Lanka tour packages — cultural triangle heritage, Ella hill country rail, Yala wildlife safaris, and southern beaches.",
};

export default async function ToursPage() {
  const db = await getDatabase();
  const copy = db.settings.pageCopy.tours;
  const publishedTours = db.tours
    .filter((t) => t.status === "published")
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <PublicShell settings={db.settings}>
      {/* Page Header Banner */}
      <section className="relative overflow-hidden bg-[#002744] pb-20 pt-36 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/tours/sigiriya.jpg"
          alt="Sigiriya Rock Fortress Sri Lanka"
          className="animate-ceygo-kenburns absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#00233e]/80 via-[#002c4f]/70 to-[#00233e]/95" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="animate-ceygo-hero-1 mb-4 flex items-center gap-1.5 text-xs font-semibold text-sky-200"
          >
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-white">Our Tours</span>
          </nav>
          <h1 className="animate-ceygo-hero-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
            {copy.heroTitle}
          </h1>
          <p className="animate-ceygo-hero-3 mt-4 max-w-2xl text-base text-sky-100 sm:text-lg">
            {copy.heroSubtitle}
          </p>
        </div>
      </section>

      {/* Main Listing Section */}
      <section className="bg-[#f4f9fc] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ToursBrowser tours={publishedTours} />
        </div>
      </section>

      {/* Supporting Benefits */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            <Reveal delay={0}>
              <div className="h-full rounded-3xl border border-slate-200 p-7 transition hover:-translate-y-1 hover:shadow-lg">
                <Car className="h-8 w-8 text-[#00a8f3]" />
                <h3 className="mt-4 text-lg font-bold text-[#002b4d]">
                  {copy.benefit1Title}
                </h3>
                <p className="mt-2 text-sm text-slate-600">{copy.benefit1Desc}</p>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className="h-full rounded-3xl border border-slate-200 p-7 transition hover:-translate-y-1 hover:shadow-lg">
                <Sparkles className="h-8 w-8 text-[#00a8f3]" />
                <h3 className="mt-4 text-lg font-bold text-[#002b4d]">
                  {copy.benefit2Title}
                </h3>
                <p className="mt-2 text-sm text-slate-600">{copy.benefit2Desc}</p>
              </div>
            </Reveal>
            <Reveal delay={200}>
              <div className="h-full rounded-3xl border border-slate-200 p-7 transition hover:-translate-y-1 hover:shadow-lg">
                <ShieldCheck className="h-8 w-8 text-[#00a8f3]" />
                <h3 className="mt-4 text-lg font-bold text-[#002b4d]">
                  {copy.benefit3Title}
                </h3>
                <p className="mt-2 text-sm text-slate-600">{copy.benefit3Desc}</p>
              </div>
            </Reveal>
          </div>

          {/* Tailor-Made Redirect Banner */}
          <Reveal variant="scale-in" delay={120}>
            <div className="mt-12 flex flex-col items-center justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#002b4d] to-[#005f8c] p-8 text-white sm:flex-row sm:p-10">
            <div>
              <h2 className="text-2xl font-extrabold">{copy.ctaTitle}</h2>
              <p className="mt-2 text-sm text-sky-100">{copy.ctaSubtitle}</p>
            </div>
            <Link
              href="/tailor-made"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-[#002b4d] shadow-lg transition hover:bg-sky-50"
            >
              {copy.ctaButtonLabel}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          </Reveal>
        </div>
      </section>
    </PublicShell>
  );
}
