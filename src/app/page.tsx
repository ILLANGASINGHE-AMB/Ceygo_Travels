import Link from "next/link";
import {
  Compass,
  ShieldCheck,
  Headphones,
  Sparkles,
  ArrowRight,
  Star,
  Phone,
  Mail,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { getDatabase } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { TourCard } from "@/components/TourCard";
import { GalleryShowcase } from "@/components/GalleryShowcase";
import { FaqAccordion } from "@/components/FaqAccordion";
import { InquiryForm } from "@/components/InquiryForm";
import { Reveal } from "@/components/Reveal";
import { HeroMedia } from "@/components/HeroMedia";
import { COUNTRIES } from "@/lib/countries";

export const dynamic = "force-dynamic";

function WhyIcon({ name }: { name: string }) {
  switch (name) {
    case "ShieldCheck":
      return <ShieldCheck className="h-6 w-6" />;
    case "Headphones":
      return <Headphones className="h-6 w-6" />;
    case "Sparkles":
      return <Sparkles className="h-6 w-6" />;
    default:
      return <Compass className="h-6 w-6" />;
  }
}

export default async function HomePage() {
  const db = await getDatabase();
  const { settings } = db;
  const copy = settings.pageCopy.home;

  const publishedTours = db.tours
    .filter((t) => t.status === "published")
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const featuredTours = publishedTours.filter((t) => t.featured);
  const showcaseTours =
    featuredTours.length > 0 ? featuredTours.slice(0, 6) : publishedTours.slice(0, 6);

  const testimonials = db.testimonials
    .filter(
      (t) =>
        t.published &&
        t.approvalStatus !== "pending" &&
        t.approvalStatus !== "declined"
    )
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const gallery = db.gallery
    .filter((g) => g.featured)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const homeFaqs = db.faqs
    .filter((f) => f.published && (f.page === "home" || f.page === "both"))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const phoneHref = `tel:${settings.phone.replace(/[^+\d]/g, "")}`;
  const waHref = `https://wa.me/${settings.whatsapp.replace(/[^\d]/g, "")}`;

  return (
    <PublicShell settings={settings}>
      {/* ================================================================
          1.2 HERO SECTION — Faithful to CeyGo Travels Visual Identity
      ================================================================ */}
      <section className="relative flex min-h-screen min-h-[100svh] w-full items-center justify-center overflow-hidden bg-[#003159] pb-20 pt-24 sm:pb-24 sm:pt-28">
        {/* Background Hero Video with Network-Aware Still Image Fallback */}
        <HeroMedia
          videoUrl={settings.heroVideoUrl || "/videos/hero-bg.mp4"}
          fallbackImageUrl={settings.heroImageUrl || "/images/hero-bg.png"}
          alt="Pristine palm-lined Sri Lankan tropical beach"
        />

        {/* Subtle Atmospheric Legibility Gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#00284d]/35 via-[#003460]/30 to-[#00233e]/60" />

        {/* Sweeping White Flight Path Arc Behind Logo */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 320"
          fill="none"
          className="pointer-events-none absolute left-1/2 top-[15%] w-[1100px] max-w-[96vw] -translate-x-1/2 opacity-80"
        >
          <path
            d="M120 230 C 420 65, 860 155, 1185 88"
            stroke="url(#flightGrad)"
            strokeWidth="3.5"
            strokeLinecap="round"
            className="animate-ceygo-flight-path"
          />
          <defs>
            <linearGradient id="flightGrad" x1="120" y1="230" x2="1185" y2="88" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ffffff" stopOpacity="0" />
              <stop offset="0.35" stopColor="#ffffff" stopOpacity="0.85" />
              <stop offset="0.85" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <g className="animate-ceygo-plane" transform="translate(1165, 62) rotate(-24)">
            <path
              d="M28 14L17 17L8 29L4 28L9 17L2 16L0 20L-3 19L-1 14L-3 9L0 8L2 12L9 11L4 0L8 -1L17 11L28 14Z"
              fill="#ffffff"
            />
          </g>
        </svg>

        {/* Centerpiece Content */}
        <div className="relative z-10 mx-auto w-full max-w-4xl px-5 text-center sm:px-6">
          {/* Transparent Brand Mark — No Background */}
          <div className="animate-ceygo-hero-1 mx-auto mb-5 flex items-center justify-center sm:mb-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={settings.logoUrl || "/images/logo-tp.png"}
              alt={settings.brandName}
              className="h-20 w-auto object-contain drop-shadow-[0_0_22px_rgba(255,255,255,0.9)] sm:h-28 lg:h-32"
            />
          </div>

          <h1 className="animate-ceygo-hero-2 mx-auto max-w-3xl text-[32px] font-extrabold leading-[1.12] tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,25,52,0.55)] sm:text-5xl lg:text-[64px]">
            {settings.heroHeadline}
          </h1>

          <p className="animate-ceygo-hero-3 mx-auto mt-4 max-w-xl text-base font-medium italic text-white/95 drop-shadow-[0_2px_12px_rgba(0,25,52,0.55)] sm:mt-5 sm:max-w-2xl sm:text-2xl">
            {settings.heroSubheadline}
          </p>

          <div className="animate-ceygo-hero-4 mx-auto mt-12 flex w-full max-w-xs flex-col items-stretch justify-center gap-3 sm:mt-16 sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 lg:mt-20">
            <Link
              href="/tours"
              className="ceygo-hero-btn inline-flex items-center justify-center gap-2.5 rounded-2xl px-7 py-3.5 text-sm font-extrabold uppercase tracking-wider text-white transition-all duration-300 hover:-translate-y-0.5 sm:px-9 sm:py-4 sm:text-base"
            >
              {settings.heroPrimaryCta || "Explore Tours"}
              <ArrowRight className="h-4 w-4 text-sky-300" />
            </Link>
            <Link
              href="/tailor-made"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/50 bg-white/15 px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-[#002b4d] sm:py-4 sm:text-base"
            >
              {settings.heroSecondaryCta || "Tailor Made Tours"}
            </Link>
          </div>
        </div>

        {/* Layered Ocean Wave Bottom Divider (fixed edge-to-edge) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 overflow-hidden leading-none">
          <svg
            viewBox="0 0 1440 130"
            fill="none"
            preserveAspectRatio="none"
            className="block h-16 w-full sm:h-24 lg:h-28"
          >
            <path
              d="M0 45 C 240 120, 520 5, 860 68 C 1100 112, 1300 42, 1440 18 L 1440 130 L 0 130 Z"
              fill="#004d7a"
              fillOpacity="0.88"
            />
            <path
              d="M0 78 C 300 18, 660 118, 1020 62 C 1220 30, 1360 55, 1440 68 L 1440 130 L 0 130 Z"
              fill="#002e52"
            />
            <path
              d="M0 45 C 240 120, 520 5, 860 68 C 1100 112, 1300 42, 1440 18"
              stroke="#35cbff"
              strokeWidth="2.5"
              strokeOpacity="0.85"
            />
          </svg>
        </div>
      </section>

      {/* ================================================================
          1.3 WHY CHOOSE CEYGO TRAVELS?
      ================================================================ */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full bg-sky-50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#0076b3]">
              {copy.whyBadge}
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#002b4d] sm:text-4xl">
              {copy.whyTitle}
            </h2>
            <p className="mt-3 text-base text-slate-600">
              {copy.whySubtitle}
            </p>
          </Reveal>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {settings.whyChooseUs.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 90}>
                <div className="group h-full rounded-3xl border border-slate-200/80 bg-[#f8fbfe] p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-sky-200 hover:bg-white hover:shadow-xl hover:shadow-sky-950/8">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00a8f3] to-[#005582] text-white shadow-md shadow-sky-500/20 transition-transform duration-300 group-hover:scale-110">
                    <WhyIcon name={item.icon} />
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-[#002b4d]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          1.4 KEY FIGURES / STATISTICS
      ================================================================ */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#00233e] via-[#003b66] to-[#005c8c] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {settings.stats.map((stat, idx) => (
              <Reveal key={stat.id} delay={idx * 90} variant="scale-in">
                <div className="h-full rounded-3xl border border-white/15 bg-white/8 px-6 py-7 text-center backdrop-blur-sm transition duration-300 hover:border-sky-300/40 hover:bg-white/12">
                  <p className="text-4xl font-extrabold tracking-tight text-[#4dd2ff] sm:text-5xl">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-sm font-bold text-white">{stat.label}</p>
                  {stat.verifiedNote && (
                    <p className="mt-1 text-xs text-sky-200/80">
                      {stat.verifiedNote}
                    </p>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          1.5 FEATURED TOUR PACKAGES
      ================================================================ */}
      <section className="bg-[#f4f9fc] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-block rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#0076b3] shadow-sm">
                {copy.featuredBadge}
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#002b4d] sm:text-4xl">
                {copy.featuredTitle}
              </h2>
              <p className="mt-2 max-w-2xl text-base text-slate-600">
                {copy.featuredSubtitle}
              </p>
            </div>
            <Link
              href="/tours"
              className="inline-flex items-center gap-2 rounded-full bg-[#003b66] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#005582]"
            >
              {copy.featuredViewAllCta}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>

          <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {showcaseTours.map((tour, idx) => (
              <Reveal key={tour.id} delay={(idx % 3) * 100}>
                <TourCard tour={tour} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          TAILOR MADE PROMO BANNER
      ================================================================ */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal variant="scale-in">
            <div className="relative overflow-hidden rounded-[2rem] bg-[#002b4d] px-8 py-14 text-white shadow-2xl sm:px-14 sm:py-16">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/tours/ella-train.jpg"
                alt="Scenic Sri Lanka highlands"
                className="absolute inset-0 h-full w-full object-cover opacity-30 transition-transform duration-1000 hover:scale-105"
              />
              <div className="relative z-10 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-400/20 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-sky-200 ring-1 ring-sky-300/30">
                  <Sparkles className="h-3.5 w-3.5" />
                  {copy.tailorBannerBadge}
                </span>
                <h2 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
                  {copy.tailorBannerTitle}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-sky-100">
                  {copy.tailorBannerSubtitle}
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <Link
                    href="/tailor-made"
                    className="inline-flex items-center gap-2 rounded-full bg-[#00a8f3] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-950/30 transition hover:-translate-y-0.5 hover:bg-[#1cbcff]"
                  >
                    {copy.tailorBannerPrimaryCta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-300" />
                    {copy.tailorBannerWhatsappCta}
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ================================================================
          1.6 CUSTOMER TESTIMONIALS / REVIEWS (Approved Only)
      ================================================================ */}
      {testimonials.length > 0 && (
        <section id="guest-reviews" className="bg-[#f4f9fc] py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto max-w-2xl text-center">
              <span className="inline-block rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#0076b3] shadow-sm">
                {copy.testimonialsBadge}
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#002b4d] sm:text-4xl">
                {copy.testimonialsTitle}
              </h2>
            </Reveal>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {testimonials.map((review, idx) => {
                const resolvedFlag =
                  review.countryFlag ||
                  COUNTRIES.find(
                    (c) =>
                      c.name.toLowerCase() === review.location.toLowerCase()
                  )?.flag ||
                  "";
                return (
                  <Reveal key={review.id} delay={(idx % 3) * 100}>
                    <article className="flex h-full flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                      <div>
                        <div className="flex items-center gap-1 text-amber-400">
                          {Array.from({ length: review.rating }).map((_, i) => (
                            <Star key={i} className="h-4 w-4 fill-current" />
                          ))}
                        </div>
                        <p className="mt-4 text-sm leading-relaxed text-slate-700">
                          &ldquo;{review.quote}&rdquo;
                        </p>
                      </div>

                      <div className="mt-6 border-t border-slate-100 pt-4">
                        <p className="text-sm font-bold text-[#002b4d]">
                          {review.name}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                          {resolvedFlag && (
                            <span className="text-base leading-none">
                              {resolvedFlag}
                            </span>
                          )}
                          <span>
                            {review.location}
                            {review.tourName ? ` • ${review.tourName}` : ""}
                          </span>
                        </p>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ================================================================
          1.7 GALLERY / VISUAL SHOWCASE
      ================================================================ */}
      {gallery.length > 0 && (
        <section className="bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto mb-10 max-w-2xl text-center">
              <span className="inline-block rounded-full bg-sky-50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#0076b3]">
                {copy.galleryBadge}
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#002b4d] sm:text-4xl">
                {copy.galleryTitle}
              </h2>
              <p className="mt-2.5 text-base text-slate-600">
                {copy.gallerySubtitle}
              </p>
            </Reveal>

            <Reveal delay={100}>
              <GalleryShowcase items={gallery} />
            </Reveal>
          </div>
        </section>
      )}

      {/* ================================================================
          1.8 FREQUENTLY ASKED QUESTIONS (FAQ)
      ================================================================ */}
      {homeFaqs.length > 0 && (
        <section className="bg-[#f4f9fc] py-20 sm:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <Reveal className="mb-12 text-center">
              <span className="inline-block rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#0076b3] shadow-sm">
                {copy.faqBadge}
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#002b4d] sm:text-4xl">
                {copy.faqTitle}
              </h2>
            </Reveal>

            <Reveal delay={100}>
              <FaqAccordion items={homeFaqs} />
            </Reveal>
          </div>
        </section>
      )}

      {/* ================================================================
          1.9 CONTACT / QUICK INQUIRY SECTION
      ================================================================ */}
      <section id="inquiry" className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid gap-8 rounded-[2rem] border border-slate-200/90 bg-[#f8fbfe] p-5 shadow-sm sm:p-8 lg:grid-cols-12 lg:gap-12 lg:p-12">
            <div className="min-w-0 lg:col-span-5">
              <span className="inline-block rounded-full bg-sky-100 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#006c96]">
                {copy.inquiryBadge}
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#002b4d]">
                {copy.inquiryTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {copy.inquirySubtitle}
              </p>

              <div className="mt-8 space-y-4">
                <a
                  href={phoneHref}
                  className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80 transition hover:ring-sky-300"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-[#0076b3]">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-500">
                      Call / WhatsApp
                    </p>
                    <p className="text-sm font-bold text-[#002b4d]">
                      {settings.phone}
                    </p>
                  </div>
                </a>

                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80 transition hover:ring-sky-300"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-[#0076b3]">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-500">
                      Email Us
                    </p>
                    <p className="text-sm font-bold text-[#002b4d]">
                      {settings.email}
                    </p>
                  </div>
                </a>

                <div className="flex items-start gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0076b3]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-500">
                      Office Location
                    </p>
                    <p className="text-sm font-medium text-slate-700">
                      {settings.address}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="min-w-0 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-8 lg:col-span-7">
              <h3 className="mb-5 text-xl font-bold text-[#002b4d]">
                {copy.inquiryFormTitle}
              </h3>
              <InquiryForm compact submitLabel={copy.inquirySubmitLabel} />
            </div>
          </div>
          </Reveal>
        </div>
      </section>
    </PublicShell>
  );
}
