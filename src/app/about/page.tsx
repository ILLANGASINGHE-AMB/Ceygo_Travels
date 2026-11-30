import Link from "next/link";
import type { Metadata } from "next";
import {
  ChevronRight,
  Eye,
  Target,
  ShieldCheck,
  Clock,
  ExternalLink,
  MapPin,
  Compass,
  ArrowRight,
} from "lucide-react";
import { getDatabase } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { FaqAccordion } from "@/components/FaqAccordion";
import { Reveal } from "@/components/Reveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Meet CeyGo Travels — a Galle-based Sri Lankan tour operator dedicated to personalized, authentic private tours across the island.",
};

export default async function AboutPage() {
  const db = await getDatabase();
  const { settings } = db;
  const copy = settings.pageCopy.about;

  const credentials = db.credentials
    .filter((c) => c.published)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const aboutFaqs = db.faqs
    .filter((f) => f.published && (f.page === "about" || f.page === "both"))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <PublicShell settings={settings}>
      {/* 4.1 Page Header */}
      <section className="relative overflow-hidden bg-[#00233e] pb-20 pt-36 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/tours/galle-fort.jpg"
          alt="Galle Fort Sri Lanka"
          className="animate-ceygo-kenburns absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#00233e]/80 via-[#002e54]/75 to-[#00233e]/95" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="animate-ceygo-hero-1 mb-4 flex items-center gap-1.5 text-xs font-semibold text-sky-200"
          >
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-white">About Us</span>
          </nav>
          <h1 className="animate-ceygo-hero-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
            {copy.heroTitle}
          </h1>
          <p className="animate-ceygo-hero-3 mt-4 max-w-2xl text-base text-sky-100 sm:text-lg">
            {copy.heroSubtitle}
          </p>
        </div>
      </section>

      {/* 4.2 Organization Introduction */}
      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#0076b3]">
              <MapPin className="h-3.5 w-3.5" />
              {settings.establishedYear}
            </span>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#002b4d] sm:text-4xl">
              {settings.aboutHeading}
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-600">
              {settings.aboutDescription}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/tours"
                className="inline-flex items-center gap-2 rounded-full bg-[#003b66] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#005791]"
              >
                Explore Our Tours
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/tailor-made"
                className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-6 py-3 text-sm font-bold text-[#004c7c] transition hover:bg-sky-100"
              >
                Tailor Made Tours
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-6">
            <div className="aspect-[4/5] overflow-hidden rounded-3xl shadow-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/tours/kandy-temple.jpg"
                alt="Kandy Sri Lanka cultural heritage"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="mt-8 aspect-[4/5] overflow-hidden rounded-3xl shadow-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/tours/mirissa-coast.jpg"
                alt="Southern Coast Mirissa Sri Lanka"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4.3 & 4.4 Vision & Mission */}
      <section className="overflow-x-clip bg-[#f4f9fc] py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-7 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <Reveal variant="slide-left">
            <div className="h-full rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-[#0076b3]">
                <Eye className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-2xl font-extrabold text-[#002b4d]">
                {copy.visionTitle}
              </h2>
              <blockquote className="mt-4 border-l-4 border-[#00a8f3] pl-4 text-base leading-relaxed text-slate-600">
                {settings.vision}
              </blockquote>
            </div>
          </Reveal>

          <Reveal variant="slide-right" delay={100}>
            <div className="h-full rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-[#0076b3]">
                <Target className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-2xl font-extrabold text-[#002b4d]">
                {copy.missionTitle}
              </h2>
              <blockquote className="mt-4 border-l-4 border-[#003b66] pl-4 text-base leading-relaxed text-slate-600">
                {settings.mission}
              </blockquote>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4.5 Organization Statistics */}
      <section className="bg-[#002b4d] py-16 text-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {settings.stats.map((s) => (
            <div
              key={s.id}
              className="rounded-3xl border border-white/15 bg-white/5 p-6 text-center"
            >
              <p className="text-4xl font-extrabold text-[#4dd2ff]">{s.value}</p>
              <p className="mt-2 text-sm font-bold text-white">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4.6 Why Choose Us */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold text-[#002b4d]">
              {copy.whyTitle}
            </h2>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {settings.whyChooseUs.map((item) => (
              <div
                key={item.id}
                className="rounded-3xl border border-slate-200 bg-[#f8fbfe] p-6"
              >
                <Compass className="h-6 w-6 text-[#00a8f3]" />
                <h3 className="mt-4 text-base font-bold text-[#002b4d]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4.7 Credentials & Certifications */}
      {credentials.length > 0 && (
        <section className="bg-[#f4f9fc] py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <span className="inline-block rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#0076b3] shadow-sm">
                {copy.credentialsBadge}
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-[#002b4d]">
                {copy.credentialsTitle}
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {credentials.map((cred) => (
                <div
                  key={cred.id}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                          cred.status === "verified"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {cred.status === "verified" ? (
                          <ShieldCheck className="h-3.5 w-3.5" />
                        ) : (
                          <Clock className="h-3.5 w-3.5" />
                        )}
                        {cred.status === "verified"
                          ? "Verified"
                          : "Verification In Progress"}
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-[#002b4d]">
                      {cred.title}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-[#0076b3]">
                      {cred.issuer}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {cred.description}
                    </p>
                  </div>

                  {cred.documentUrl && (
                    <a
                      href={cred.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#005582] hover:text-[#00a8f3]"
                    >
                      View Document
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4.8 FAQ & 4.9 Contact CTA */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-8 text-center text-3xl font-extrabold text-[#002b4d]">
            {copy.faqTitle}
          </h2>
          <FaqAccordion items={aboutFaqs} />

          <div className="mt-14 rounded-3xl bg-[#edf8ff] p-8 text-center ring-1 ring-sky-200/70">
            <h3 className="text-2xl font-extrabold text-[#002b4d]">
              {copy.ctaTitle}
            </h3>
            <p className="mt-2 text-sm text-slate-600">{copy.ctaSubtitle}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/contact"
                className="rounded-full bg-[#003b66] px-7 py-3 text-sm font-bold text-white hover:bg-[#005791]"
              >
                {copy.ctaPrimaryLabel}
              </Link>
              <Link
                href="/tailor-made"
                className="rounded-full bg-white px-7 py-3 text-sm font-bold text-[#003b66] ring-1 ring-slate-200 hover:bg-slate-50"
              >
                {copy.ctaSecondaryLabel}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
