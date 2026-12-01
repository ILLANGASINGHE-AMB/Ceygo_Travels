import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Tour } from "@/types/cms";
import { Reveal } from "@/components/Reveal";
import { MaskTextReveal } from "@/components/motion/MaskTextReveal";
import { ParallaxCurtainImage } from "@/components/motion/ParallaxCurtainImage";

const EDITORIAL_TITLE_OVERRIDES: Record<string, string> = {
  "smart-and-traditions-cultural-triangle": "The Cultural Triangle",
  "emerald-highlands-and-scenic-rail": "Emerald Highlands",
  "wild-sri-lanka-leopard-and-elephant-safari": "Into the Wild",
  "southern-coast-bliss-and-galle-fort": "Southern Coast & Galle",
  "grand-pearl-of-the-indian-ocean-10-day-tour": "Grand Island Odyssey",
};

function getEditorialDisplayTitle(tour: Tour): string {
  const mapped = EDITORIAL_TITLE_OVERRIDES[tour.slug];
  if (mapped) return mapped;

  if (tour.title.includes(":")) {
    const [left, right] = tour.title.split(":").map((s) => s.trim());
    if (left && left.length <= 28) return left;
    if (right && right.length <= 28) return right;
  }
  return tour.title;
}

function getImageObjectPosition(coverImage: string): string {
  const lower = coverImage.toLowerCase();
  if (lower.includes("sigiriya")) return "50% 45%";
  if (lower.includes("ella-train")) return "55% 58%";
  if (lower.includes("yala-safari")) return "60% 50%";
  if (lower.includes("galle-fort")) return "50% 50%";
  if (lower.includes("mirissa")) return "50% 55%";
  return "50% 50%";
}

function formatStartingPrice(tour: Tour): string {
  if (tour.startingPrice !== null) {
    const currencyUpper = (tour.currency || "USD").trim().toUpperCase();
    const symbol = currencyUpper === "USD" ? "$" : `${tour.currency} `;
    return `From ${symbol}${tour.startingPrice.toLocaleString()}`;
  }
  return "Custom Quote";
}

export function JourneyCollection({ tours }: { tours: Tour[] }) {
  if (tours.length === 0) return null;

  const groups: Tour[][] = [];
  for (let i = 0; i < tours.length; i += 3) {
    groups.push(tours.slice(i, i + 3));
  }

  return (
    <section className="bg-[#F7F6F2] py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        {/* Minimal Editorial Section Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <Reveal variant="fade-in" duration={600}>
            <p className="text-[14px] font-semibold uppercase tracking-[0.18em] text-[#087F8C]">
              THE JOURNEY COLLECTION
            </p>
          </Reveal>

          <MaskTextReveal
            as="h2"
            delay={90}
            duration={780}
            wrapperClassName="mt-3.5"
            className="text-[clamp(34px,3.5vw,44px)] font-extrabold leading-[1.14] tracking-[-0.02em] text-[#073A48]"
          >
            Find Your Next Escape.
          </MaskTextReveal>

          <Reveal variant="fade-in" delay={200} duration={650}>
            <p className="mt-3 text-[17px] font-normal leading-relaxed text-[#647477] sm:text-[18px]">
              Extraordinary journeys. Unforgettable moments.
            </p>
          </Reveal>
        </div>

        {/* Asymmetrical Editorial Spreads — Preserved 4-Row x 2-Column Subgrid */}
        <div className="mt-14 space-y-16 sm:mt-16">
          {groups.map((items) => {
            if (items.length === 3) {
              const [lead, second, third] = items;
              return (
                <div
                  key={lead.id}
                  className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-8 lg:grid-cols-2 lg:grid-rows-[205px_auto_205px_auto] lg:gap-x-9 lg:gap-y-0 xl:grid-rows-[225px_auto_225px_auto] xl:gap-x-11"
                >
                  {/* 01 — Large Featured Journey (Left) */}
                  <Link
                    href={`/tours/${lead.slug}`}
                    className="group flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F8C] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F7F6F2] md:col-span-2 lg:col-span-1 lg:col-start-1 lg:row-span-4 lg:row-start-1 lg:grid lg:grid-rows-subgrid"
                  >
                    <ParallaxCurtainImage
                      src={lead.coverImage}
                      alt={lead.title}
                      objectPosition={getImageObjectPosition(lead.coverImage)}
                      revealDelayMs={0}
                      maxTravelPx={48}
                      containerClassName="aspect-[4/3] md:aspect-[16/9] lg:row-span-3 lg:aspect-auto lg:h-full"
                    />

                    <Reveal
                      variant="fade-up-sm"
                      delay={180}
                      duration={650}
                      className="flex items-center justify-between gap-4 pt-4 lg:row-start-4 lg:self-start"
                    >
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[clamp(23px,2.2vw,29px)] font-extrabold leading-[1.2] tracking-[-0.015em] text-[#073A48] transition-colors duration-500 group-hover:text-[#087F8C]">
                          {getEditorialDisplayTitle(lead)}
                        </h3>
                        <p className="mt-1.5 text-[14.5px] text-[#647477]">
                          <span>{lead.durationLabel}</span>
                          <span
                            className="mx-2 text-[#647477]/60"
                            aria-hidden="true"
                          >
                            ·
                          </span>
                          <span className="font-semibold text-[#073A48]">
                            {formatStartingPrice(lead)}
                          </span>
                        </p>
                      </div>

                      <span
                        aria-hidden="true"
                        className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-[#073A48] bg-transparent text-[#073A48] transition-all duration-500 ease-out group-hover:bg-[#073A48] group-hover:text-[#F7F6F2]"
                      >
                        <ArrowUpRight className="h-[19px] w-[19px] transition-transform duration-500 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                    </Reveal>
                  </Link>

                  {/* 02 — Top-Right Stacked Journey */}
                  <Link
                    href={`/tours/${second.slug}`}
                    className="group flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F8C] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F7F6F2] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:grid lg:grid-rows-subgrid"
                  >
                    <ParallaxCurtainImage
                      src={second.coverImage}
                      alt={second.title}
                      objectPosition={getImageObjectPosition(second.coverImage)}
                      revealDelayMs={120}
                      maxTravelPx={38}
                      containerClassName="aspect-[16/9] lg:aspect-auto lg:h-full"
                    />

                    <Reveal
                      variant="fade-up-sm"
                      delay={260}
                      duration={650}
                      className="flex items-center justify-between gap-4 pt-3.5 lg:pb-6"
                    >
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[clamp(19px,1.6vw,22px)] font-bold leading-[1.22] tracking-[-0.01em] text-[#073A48] transition-colors duration-500 group-hover:text-[#087F8C]">
                          {getEditorialDisplayTitle(second)}
                        </h3>
                        <p className="mt-1 text-[14px] text-[#647477]">
                          <span>{second.durationLabel}</span>
                          <span
                            className="mx-2 text-[#647477]/60"
                            aria-hidden="true"
                          >
                            ·
                          </span>
                          <span className="font-semibold text-[#073A48]">
                            {formatStartingPrice(second)}
                          </span>
                        </p>
                      </div>

                      <span
                        aria-hidden="true"
                        className="inline-flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full border border-[#073A48] bg-transparent text-[#073A48] transition-all duration-500 ease-out group-hover:bg-[#073A48] group-hover:text-[#F7F6F2]"
                      >
                        <ArrowUpRight className="h-[17px] w-[17px] transition-transform duration-500 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                    </Reveal>
                  </Link>

                  {/* 03 — Bottom-Right Stacked Journey */}
                  <Link
                    href={`/tours/${third.slug}`}
                    className="group flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087F8C] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F7F6F2] lg:col-start-2 lg:row-span-2 lg:row-start-3 lg:grid lg:grid-rows-subgrid"
                  >
                    <ParallaxCurtainImage
                      src={third.coverImage}
                      alt={third.title}
                      objectPosition={getImageObjectPosition(third.coverImage)}
                      revealDelayMs={220}
                      maxTravelPx={38}
                      containerClassName="aspect-[16/9] lg:aspect-auto lg:h-full"
                    />

                    <Reveal
                      variant="fade-up-sm"
                      delay={340}
                      duration={650}
                      className="flex items-center justify-between gap-4 pt-4 lg:self-start"
                    >
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[clamp(19px,1.6vw,22px)] font-bold leading-[1.22] tracking-[-0.01em] text-[#073A48] transition-colors duration-500 group-hover:text-[#087F8C]">
                          {getEditorialDisplayTitle(third)}
                        </h3>
                        <p className="mt-1 text-[14px] text-[#647477]">
                          <span>{third.durationLabel}</span>
                          <span
                            className="mx-2 text-[#647477]/60"
                            aria-hidden="true"
                          >
                            ·
                          </span>
                          <span className="font-semibold text-[#073A48]">
                            {formatStartingPrice(third)}
                          </span>
                        </p>
                      </div>

                      <span
                        aria-hidden="true"
                        className="inline-flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full border border-[#073A48] bg-transparent text-[#073A48] transition-all duration-500 ease-out group-hover:bg-[#073A48] group-hover:text-[#F7F6F2]"
                      >
                        <ArrowUpRight className="h-[17px] w-[17px] transition-transform duration-500 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                    </Reveal>
                  </Link>
                </div>
              );
            }

            return (
              <div key={items[0].id} className="grid grid-cols-1 gap-8 md:grid-cols-2">
                {items.map((tour, idx) => (
                  <Link
                    key={tour.id}
                    href={`/tours/${tour.slug}`}
                    className="group flex flex-col"
                  >
                    <ParallaxCurtainImage
                      src={tour.coverImage}
                      alt={tour.title}
                      objectPosition={getImageObjectPosition(tour.coverImage)}
                      revealDelayMs={idx * 100}
                      maxTravelPx={38}
                      containerClassName="aspect-[16/10]"
                    />
                    <Reveal
                      variant="fade-up-sm"
                      delay={160 + idx * 100}
                      duration={650}
                      className="flex items-center justify-between gap-4 pt-3.5"
                    >
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[21px] font-bold text-[#073A48] transition-colors duration-500 group-hover:text-[#087F8C]">
                          {getEditorialDisplayTitle(tour)}
                        </h3>
                        <p className="mt-1 text-[14px] text-[#647477]">
                          <span>{tour.durationLabel}</span>
                          <span
                            className="mx-2 text-[#647477]/60"
                            aria-hidden="true"
                          >
                            ·
                          </span>
                          <span className="font-semibold text-[#073A48]">
                            {formatStartingPrice(tour)}
                          </span>
                        </p>
                      </div>

                      <span
                        aria-hidden="true"
                        className="inline-flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full border border-[#073A48] bg-transparent text-[#073A48] transition-all duration-500 ease-out group-hover:bg-[#073A48] group-hover:text-[#F7F6F2]"
                      >
                        <ArrowUpRight className="h-[17px] w-[17px] transition-transform duration-500 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                    </Reveal>
                  </Link>
                ))}
              </div>
            );
          })}
        </div>

        {/* Single Centered Explore All Journeys Button */}
        <Reveal
          variant="fade-up-sm"
          delay={180}
          duration={650}
          className="mt-14 flex justify-center sm:mt-16"
        >
          <Link
            href="/tours"
            className="inline-flex h-[48px] items-center justify-center rounded-[4px] border border-[#073A48] bg-transparent px-8 text-[15px] font-semibold tracking-[0.01em] text-[#073A48] transition-colors duration-300 hover:bg-[#073A48] hover:text-[#F7F6F2]"
          >
            Explore All Journeys
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
