"use client";

import { useState, useMemo } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import type { Tour } from "@/types/cms";
import { TourCard } from "@/components/TourCard";

export function ToursBrowser({ tours }: { tours: Tour[] }) {
  const categories = useMemo(() => {
    const unique = Array.from(new Set(tours.map((t) => t.category)));
    return ["All", ...unique];
  }, [tours]);

  const [category, setCategory] = useState("All");
  const [durationFilter, setDurationFilter] = useState<"all" | "short" | "medium" | "long">("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return tours.filter((tour) => {
      if (category !== "All" && tour.category !== category) return false;
      if (durationFilter === "short" && tour.durationDays > 5) return false;
      if (
        durationFilter === "medium" &&
        (tour.durationDays < 6 || tour.durationDays > 8)
      ) {
        return false;
      }
      if (durationFilter === "long" && tour.durationDays < 9) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${tour.title} ${tour.shortDescription} ${tour.category} ${tour.destinations
          .map((d) => d.name)
          .join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tours, category, durationFilter, query]);

  return (
    <div>
      {/* Filter & Search Bar */}
      <div className="mb-10 space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search destinations, Sigiriya, Yala, Ella, beaches..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition focus:border-[#00a8f3] focus:bg-white focus:ring-2 focus:ring-sky-100"
            />
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-slate-500" />
            <select
              value={durationFilter}
              onChange={(e) =>
                setDurationFilter(
                  e.target.value as "all" | "short" | "medium" | "long"
                )
              }
              aria-label="Filter by duration"
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-[#00a8f3] focus:bg-white"
            >
              <option value="all">Any Duration</option>
              <option value="short">Short Escapes (1–5 Days)</option>
              <option value="medium">Classic Journeys (6–8 Days)</option>
              <option value="long">Grand Circuits (9+ Days)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
                category === cat
                  ? "bg-[#003b66] text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-sky-50 hover:text-[#006c96]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <p className="mb-6 text-sm font-medium text-slate-500">
        Showing <strong className="text-[#002b4d]">{filtered.length}</strong>{" "}
        {filtered.length === 1 ? "tour package" : "tour packages"}
      </p>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-14 text-center">
          <p className="text-lg font-bold text-[#002b4d]">
            No matching tours found
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Try clearing your filters or craft a custom itinerary on our Tailor
            Made Tours page.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("All");
              setDurationFilter("all");
              setQuery("");
            }}
            className="mt-5 rounded-full bg-[#003b66] px-6 py-2.5 text-sm font-bold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tour) => (
            <TourCard key={tour.id} tour={tour} />
          ))}
        </div>
      )}
    </div>
  );
}
