import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  Star,
  MessageCircle,
} from "lucide-react";
import { getDatabase } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { CeygoExperience } from "@/components/CeygoExperience";
import { EditorialStatsStrip } from "@/components/EditorialStatsStrip";
import { JourneyCollection } from "@/components/JourneyCollection";
import { BespokeInquirySection } from "@/components/BespokeInquirySection";
import { GalleryShowcase } from "@/components/GalleryShowcase";
import { FaqAccordion } from "@/components/FaqAccordion";
import { Reveal } from "@/components/Reveal";
import { MaskTextReveal } from "@/components/motion/MaskTextReveal";
import { HeroSection } from "@/components/hero/HeroSection";
import { COUNTRIES } from "@/lib/countries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = await getDatabase();
  const { settings } = db;
  const copy = settings.pageCopy.home;

  const publishedTours = db.tours
    .filter((t) => t.status === "published")
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const featuredTours = publishedTours.filter((t) => t.featured);
  const showcaseTours =
    featuredTours.length > 0 ? featuredTours.slice(0, 3) : publishedTours.slice(0, 3);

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

  const waHref = `https://wa.me/${settings.whatsapp.replace(/[^\d]/g, "")}`;

  const configuredSocials = settings.socialLinks.filter((s) => Boolean(s.url));
  const standardSocials = configuredSocials.filter(
    (s) => !s.platform.trim().toLowerCase().includes("whatsapp")
  );
  const whatsappSocialUrl =
    configuredSocials.find((s) =>
      s.platform.trim().toLowerCase().includes("whatsapp")
    )?.url || waHref;

  return (
    <PublicShell settings={settings}>
      {/* ================================================================
          1.2 HERO SECTION — Cinematic Slideshow + Brand Reveal Transition
      ================================================================ */}
      <HeroSection
        heroHeadline={settings.heroHeadline}
        standardSocials={standardSocials}
        whatsappUrl={whatsappSocialUrl}
      />

      {/* ================================================================
          1.3 THE CEYGO EXPERIENCE — Exact 2x2 Reference Layout
      ================================================================ */}
      <CeygoExperience />

      {/* ================================================================
          1.4 KEY FIGURES / EDITORIAL STATISTICS STRIP
      ================================================================ */}
      <EditorialStatsStrip stats={settings.stats} />

      {/* ================================================================
          1.5 THE JOURNEY COLLECTION — Asymmetrical Editorial Grid
      ================================================================ */}
      <JourneyCollection tours={showcaseTours} />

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
          1.8 FREQUENTLY ASKED QUESTIONS — Editorial Accordion
      ================================================================ */}
      {homeFaqs.length > 0 && (
        <section className="border-b border-[#073A48]/10 bg-[#F7F6F2] px-5 py-[48px] sm:px-8 sm:py-16 lg:py-[88px]">
          <div className="mx-auto w-full max-w-[1200px]">
            <div className="mx-auto flex flex-col items-center text-center">
              <Reveal variant="fade-in" duration={600}>
                <div className="flex items-center justify-center gap-3.5">
                  <span
                    aria-hidden="true"
                    className="h-px w-[28px] bg-[#087F8C]/60"
                  />
                  <p className="text-[12px] font-semibold uppercase tracking-[3.5px] text-[#087F8C]">
                    TRAVEL ESSENTIALS
                  </p>
                  <span
                    aria-hidden="true"
                    className="h-px w-[28px] bg-[#087F8C]/60"
                  />
                </div>
              </Reveal>

              <MaskTextReveal
                as="h2"
                delay={90}
                duration={780}
                wrapperClassName="mt-4"
                className="text-center text-[clamp(32px,4vw,52px)] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#073A48]"
              >
                Before You Go.
              </MaskTextReveal>

              <Reveal variant="fade-in" delay={200} duration={650}>
                <p className="mt-3.5 max-w-xl text-center text-[16px] font-normal leading-[1.6] text-[#647477] sm:text-[17px]">
                  Everything you need to know before your journey.
                </p>
              </Reveal>
            </div>

            <div className="mx-auto mt-10 w-full max-w-[900px] sm:mt-11 lg:mt-[44px]">
              <FaqAccordion items={homeFaqs} variant="editorial" />

              <Reveal variant="fade-up-sm" delay={180} duration={600}>
                <p className="mt-9 text-center text-[14.5px] leading-relaxed text-[#647477] sm:mt-10">
                  Still have a question?{" "}
                  <Link
                    href="/contact"
                    className="font-semibold text-[#073A48] underline decoration-[#073A48]/45 underline-offset-4 transition-colors duration-200 hover:text-[#087F8C] hover:decoration-[#087F8C]"
                  >
                    Get in touch with our team
                  </Link>
                </p>
              </Reveal>
            </div>
          </div>
        </section>
      )}

      {/* ================================================================
          1.9 BESPOKE EDITORIAL INQUIRY SECTION
      ================================================================ */}
      <BespokeInquirySection />
    </PublicShell>
  );
}
