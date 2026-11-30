import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ChevronRight,
  Clock,
  CheckCircle2,
  XCircle,
  MapPin,
  Sparkles,
  Calendar,
  Compass,
  Phone,
  MessageCircle,
} from "lucide-react";
import { getDatabase } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { TourCard } from "@/components/TourCard";
import { InquiryForm } from "@/components/InquiryForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = await getDatabase();
  const tour = db.tours.find((t) => t.slug === slug && t.status === "published");
  if (!tour) {
    return { title: "Tour Not Found" };
  }
  return {
    title: tour.seo?.metaTitle || tour.title,
    description: tour.seo?.metaDescription || tour.shortDescription,
    openGraph: {
      title: tour.title,
      description: tour.shortDescription,
      images: [tour.coverImage],
    },
  };
}

export default async function TourDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = await getDatabase();
  const tour = db.tours.find((t) => t.slug === slug && t.status === "published");

  if (!tour) {
    notFound();
  }

  const relatedTours = db.tours
    .filter((t) => t.status === "published" && t.id !== tour.id)
    .slice(0, 3);

  const waHref = `https://wa.me/${db.settings.whatsapp.replace(
    /[^\d]/g,
    ""
  )}?text=${encodeURIComponent(
    `Hello CeyGo Travels! I am interested in the "${tour.title}" (${tour.durationLabel}).`
  )}`;

  return (
    <PublicShell settings={db.settings}>
      {/* 1. Tour Hero */}
      <section className="relative overflow-hidden bg-[#00233e] pb-20 pt-36 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={tour.coverImage}
          alt={tour.title}
          className="animate-ceygo-kenburns absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#00233e] via-[#00233e]/65 to-[#00233e]/75" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="animate-ceygo-hero-1 mb-5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-sky-200"
          >
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href="/tours" className="hover:text-white">
              Our Tours
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-white">{tour.title}</span>
          </nav>

          <div className="animate-ceygo-hero-1 flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-sky-400/25 px-3.5 py-1 text-xs font-bold text-sky-100 ring-1 ring-sky-300/30">
              {tour.category}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-white backdrop-blur-sm">
              <Clock className="h-3.5 w-3.5 text-sky-300" />
              {tour.durationLabel}
            </span>
          </div>

          <h1 className="animate-ceygo-hero-2 mt-4 max-w-4xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            {tour.title}
          </h1>
          <p className="animate-ceygo-hero-3 mt-4 max-w-2xl text-base text-sky-100 sm:text-lg">
            {tour.shortDescription}
          </p>

          <div className="animate-ceygo-hero-4 mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#inquire"
              className="ceygo-hero-btn inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold text-white"
            >
              Request Custom Quote
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" />
              Ask via WhatsApp
            </a>
            {tour.startingPrice !== null && (
              <div className="rounded-2xl bg-white/10 px-5 py-2.5 backdrop-blur-sm ring-1 ring-white/20">
                <p className="text-[11px] uppercase tracking-wider text-sky-200">
                  Indicative Starting From
                </p>
                <p className="text-lg font-extrabold text-white">
                  {tour.currency} {tour.startingPrice.toLocaleString()}{" "}
                  <span className="text-xs font-normal text-sky-200">/ person</span>
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Inquiry Sidebar */}
      <section className="bg-[#f4f9fc] py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left 8 Columns */}
          <div className="min-w-0 space-y-8 sm:space-y-10 lg:col-span-8">
            {/* 3. Specifications / Key Details */}
            {tour.specifications.length > 0 && (
              <div className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-3 lg:grid-cols-5">
                {tour.specifications.map((spec) => (
                  <div key={spec.label} className="rounded-2xl bg-slate-50 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {spec.label}
                    </p>
                    <p className="mt-1 text-sm font-bold text-[#002b4d]">
                      {spec.value}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* 2. Overview & Highlights */}
            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
              <h2 className="text-2xl font-extrabold text-[#002b4d]">
                Journey Overview
              </h2>
              <p className="mt-4 leading-relaxed text-slate-700">
                {tour.overview}
              </p>

              {tour.idealFor && (
                <div className="mt-6 rounded-2xl bg-sky-50/70 p-4 text-sm text-[#003b66] ring-1 ring-sky-100">
                  <strong className="font-bold">Ideal For:</strong> {tour.idealFor}
                </div>
              )}

              {tour.highlights.length > 0 && (
                <div className="mt-7">
                  <h3 className="flex items-center gap-2 text-lg font-bold text-[#002b4d]">
                    <Sparkles className="h-5 w-5 text-[#00a8f3]" />
                    Tour Highlights
                  </h3>
                  <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                    {tour.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-start gap-2.5 text-sm text-slate-700"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00a8f3]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* 4. Day-by-Day Itinerary */}
            {tour.itinerary.length > 0 && (
              <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
                <h2 className="flex items-center gap-2.5 text-2xl font-extrabold text-[#002b4d]">
                  <Calendar className="h-6 w-6 text-[#00a8f3]" />
                  Day-by-Day Itinerary
                </h2>
                <div className="mt-7 space-y-6 border-l-2 border-sky-200 pl-6">
                  {tour.itinerary.map((step) => (
                    <div key={step.day} className="relative">
                      <span className="absolute -left-[35px] flex h-6 w-6 items-center justify-center rounded-full bg-[#003b66] text-xs font-bold text-white ring-4 ring-white">
                        {step.day}
                      </span>
                      <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-base font-bold text-[#002b4d]">
                            Day {step.day}: {step.title}
                          </h3>
                          {step.location && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#006c96] ring-1 ring-sky-100">
                              <MapPin className="h-3 w-3" />
                              {step.location}
                            </span>
                          )}
                        </div>
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Locations / Destinations Covered */}
            {tour.destinations.length > 0 && (
              <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
                <h2 className="flex items-center gap-2 text-2xl font-extrabold text-[#002b4d]">
                  <Compass className="h-6 w-6 text-[#00a8f3]" />
                  Destinations Covered
                </h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {tour.destinations.map((dest) => (
                    <div
                      key={dest.name}
                      className="rounded-2xl border border-slate-100 bg-[#f8fbfe] p-5"
                    >
                      <h3 className="text-base font-bold text-[#002b4d]">
                        {dest.name}
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-600">
                        {dest.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. Options / Variations & 7. Key Activities */}
            {(tour.options.length > 0 || tour.activities.length > 0) && (
              <div className="grid gap-6 md:grid-cols-2">
                {tour.options.length > 0 && (
                  <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                    <h2 className="text-xl font-extrabold text-[#002b4d]">
                      Accommodation & Style Options
                    </h2>
                    <div className="mt-5 space-y-4">
                      {tour.options.map((opt) => (
                        <div
                          key={opt.name}
                          className="rounded-2xl bg-sky-50/60 p-4 ring-1 ring-sky-100"
                        >
                          <p className="text-sm font-bold text-[#003b66]">
                            {opt.name}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            {opt.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {tour.activities.length > 0 && (
                  <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                    <h2 className="text-xl font-extrabold text-[#002b4d]">
                      Signature Experiences
                    </h2>
                    <div className="mt-5 flex flex-wrap gap-2.5">
                      {tour.activities.map((act) => (
                        <span
                          key={act}
                          className="rounded-full bg-[#edf8ff] px-4 py-2 text-xs font-bold text-[#004c7c] ring-1 ring-sky-200/70"
                        >
                          {act}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 8 & 9. What's Included vs What's Not Included */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-3xl border border-emerald-200/80 bg-white p-7 shadow-sm">
                <h2 className="text-xl font-extrabold text-emerald-950">
                  What&apos;s Included
                </h2>
                <ul className="mt-5 space-y-3">
                  {tour.inclusions.map((inc) => (
                    <li
                      key={inc}
                      className="flex items-start gap-2.5 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-3xl border border-rose-200/70 bg-white p-7 shadow-sm">
                <h2 className="text-xl font-extrabold text-rose-950">
                  What&apos;s Not Included
                </h2>
                <ul className="mt-5 space-y-3">
                  {tour.exclusions.map((exc) => (
                    <li
                      key={exc}
                      className="flex items-start gap-2.5 text-sm text-slate-700"
                    >
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 10. Tour Photo Gallery */}
            {tour.galleryImages.length > 0 && (
              <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
                <h2 className="text-2xl font-extrabold text-[#002b4d]">
                  Tour Gallery
                </h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {tour.galleryImages.map((img, i) => (
                    <div
                      key={`${img}-${i}`}
                      className="aspect-[16/10] overflow-hidden rounded-2xl bg-slate-100"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img}
                        alt={`${tour.title} photo ${i + 1}`}
                        className="h-full w-full object-cover transition duration-500 hover:scale-105"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 11. Sticky Inquiry Sidebar */}
          <aside id="inquire" className="min-w-0 lg:col-span-4">
            <div className="sticky top-28 space-y-6">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg shadow-sky-950/5 sm:p-7">
                <span className="inline-block rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-[#006c96]">
                  Personalized Proposal
                </span>
                <h2 className="mt-3 text-xl font-extrabold text-[#002b4d]">
                  Inquire About This Tour
                </h2>
                {tour.priceNote && (
                  <p className="mt-1.5 text-xs text-slate-500">{tour.priceNote}</p>
                )}

                <div className="mt-5">
                  <InquiryForm
                    tourSlug={tour.slug}
                    tourTitle={tour.title}
                    submitLabel="Request Tour Quote"
                    compact
                  />
                </div>

                <div className="mt-6 border-t border-slate-100 pt-5">
                  <p className="text-xs font-semibold text-slate-500">
                    Prefer to speak directly?
                  </p>
                  <div className="mt-3 flex flex-col gap-2">
                    <a
                      href={`tel:${db.settings.phone.replace(/[^+\d]/g, "")}`}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-xs font-bold text-[#002b4d] hover:bg-slate-200"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#0076b3]" />
                      {db.settings.phone}
                    </a>
                    <Link
                      href="/tailor-made"
                      className="inline-flex items-center justify-center rounded-xl border border-sky-200 px-4 py-2.5 text-xs font-bold text-[#005582] hover:bg-sky-50"
                    >
                      Customize Every Day →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* 12. Related Tours */}
      {relatedTours.length > 0 && (
        <section className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-extrabold text-[#002b4d] sm:text-3xl">
              You May Also Love
            </h2>
            <div className="mt-8 grid gap-7 md:grid-cols-3">
              {relatedTours.map((rel) => (
                <TourCard key={rel.id} tour={rel} />
              ))}
            </div>
          </div>
        </section>
      )}
    </PublicShell>
  );
}
