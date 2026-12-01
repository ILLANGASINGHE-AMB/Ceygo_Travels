import Link from "next/link";
import { Clock, MapPin, ArrowRight, Sparkles } from "lucide-react";
import type { Tour } from "@/types/cms";

export function TourCard({ tour }: { tour: Tour }) {
  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-sky-950/10">
      <Link
        href={`/tours/${tour.slug}`}
        className="relative block aspect-[16/10] overflow-hidden bg-slate-100"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={tour.coverImage}
          alt={tour.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#00233e]/70 via-transparent to-transparent" />

        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#003b66] shadow-sm backdrop-blur-sm">
            {tour.category}
          </span>
          {tour.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#00a8f3] px-3 py-1 text-xs font-bold text-white shadow-sm">
              <Sparkles className="h-3 w-3" />
              Featured
            </span>
          )}
        </div>

        <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-white">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
            <Clock className="h-3.5 w-3.5 text-sky-300" />
            {tour.durationLabel}
          </span>
          {tour.startingPrice !== null && (
            <span className="rounded-full bg-[#00233e]/85 px-3 py-1 text-xs font-bold text-sky-200 backdrop-blur-sm">
              From{" "}
              {(tour.currency || "USD").trim().toUpperCase() === "USD"
                ? `$${tour.startingPrice.toLocaleString()}`
                : `${tour.currency} ${tour.startingPrice.toLocaleString()}`}
            </span>
          )}
        </div>
      </Link>

      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
        <Link href={`/tours/${tour.slug}`}>
          <h3 className="text-lg font-bold leading-snug text-[#002b4d] transition group-hover:text-[#0086c9]">
            {tour.title}
          </h3>
        </Link>
        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600">
          {tour.shortDescription}
        </p>

        {tour.destinations.length > 0 && (
          <div className="mt-4 flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#00a8f3]" />
            <span className="min-w-0 flex-1 truncate">
              {tour.destinations.map((d) => d.name).join(" • ")}
            </span>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <Link
            href={`/tours/${tour.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#004f82] transition hover:text-[#00a8f3]"
          >
            View Details
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href={`/tours/${tour.slug}#inquire`}
            className="rounded-full bg-[#edf8ff] px-4 py-1.5 text-xs font-bold text-[#004b7a] transition hover:bg-[#003e6b] hover:text-white"
          >
            Inquire
          </Link>
        </div>
      </div>
    </article>
  );
}
