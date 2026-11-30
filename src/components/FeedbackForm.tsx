"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Star,
  Search,
  ChevronDown,
  Send,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  User,
  Globe2,
  MessageSquare,
} from "lucide-react";
import { COUNTRIES, type CountryOption } from "@/lib/countries";

const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent!",
};

export function FeedbackForm() {
  const [name, setName] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<CountryOption | null>(
    null
  );
  const [feedback, setFeedback] = useState("");
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [website, setWebsite] = useState(""); // honeypot

  const [countryOpen, setCountryOpen] = useState(false);
  const [countryQuery, setCountryQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedReview, setSubmittedReview] = useState<{
    name: string;
    country: string;
    flag: string;
    rating: number;
    feedback: string;
  } | null>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setCountryOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCountryOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const filteredCountries = useMemo(() => {
    const q = countryQuery.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
    );
  }, [countryQuery]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (!selectedCountry) {
      setError("Please select your country.");
      return;
    }
    if (!feedback.trim() || feedback.trim().length < 8) {
      setError("Please write a short review about your experience.");
      return;
    }
    if (rating < 1 || rating > 5) {
      setError("Please select a star rating.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/public/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          country: selectedCountry.name,
          countryFlag: selectedCountry.flag,
          feedback: feedback.trim(),
          rating,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit feedback. Please try again.");
      } else {
        setSubmittedReview({
          name: name.trim(),
          country: selectedCountry.name,
          flag: selectedCountry.flag,
          rating,
          feedback: feedback.trim(),
        });
        setName("");
        setSelectedCountry(null);
        setFeedback("");
        setRating(5);
      }
    } catch {
      setError("Network error while submitting feedback. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedReview) {
    return (
      <div className="mx-auto max-w-xl rounded-[2rem] border border-emerald-200 bg-white p-8 text-center shadow-xl sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h2 className="mt-5 text-2xl font-extrabold text-[#002b4d]">
          Thank You for Your Feedback!
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Your review has been submitted to our team. Once approved, it will be
          featured in <strong>What Our Guests Say</strong> on CeyGo Travels.
        </p>

        {/* Preview of Submitted Review */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-[#f8fbfe] p-5 text-left">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-amber-400">
              {Array.from({ length: submittedReview.rating }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
              Pending Approval
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            &ldquo;{submittedReview.feedback}&rdquo;
          </p>
          <p className="mt-3 text-xs font-bold text-[#002b4d]">
            {submittedReview.name} • {submittedReview.flag}{" "}
            {submittedReview.country}
          </p>
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#003b66] px-7 py-3 text-sm font-bold text-white hover:bg-[#005582]"
          >
            Back to Home Page
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const activeStars = hoverRating || rating;

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-xl rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl sm:p-9"
    >
      {/* Honeypot */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />

      {error && (
        <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-6">
        {/* 1. Name */}
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600">
            <User className="h-3.5 w-3.5 text-[#00a8f3]" />
            Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name (e.g. Sarah & David)"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
          />
        </div>

        {/* 2. Country (Select or Search — Shows With Flag) */}
        <div ref={dropdownRef} className="relative z-40">
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600">
            <Globe2 className="h-3.5 w-3.5 text-[#00a8f3]" />
            Country *
          </label>
          <button
            type="button"
            onClick={() => setCountryOpen((prev) => !prev)}
            aria-expanded={countryOpen}
            className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm outline-none transition hover:border-sky-300 focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
          >
            {selectedCountry ? (
              <span className="flex items-center gap-2.5 font-semibold text-[#002b4d]">
                <span className="text-xl leading-none">
                  {selectedCountry.flag}
                </span>
                <span>{selectedCountry.name}</span>
              </span>
            ) : (
              <span className="text-slate-400">
                Select or search your country...
              </span>
            )}
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                countryOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {countryOpen && (
            <div className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_50px_rgba(0,35,62,0.18)] ring-1 ring-slate-200/80">
              <div className="border-b border-slate-100 p-2.5">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    autoFocus
                    value={countryQuery}
                    onChange={(e) => setCountryQuery(e.target.value)}
                    placeholder="Search country..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#00a8f3] focus:bg-white"
                  />
                </div>
              </div>
              <ul className="max-h-60 overflow-y-auto p-1.5">
                {filteredCountries.length === 0 ? (
                  <li className="px-3 py-4 text-center text-xs text-slate-400">
                    No country found
                  </li>
                ) : (
                  filteredCountries.map((c) => {
                    const active = selectedCountry?.code === c.code;
                    return (
                      <li key={c.code}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCountry(c);
                            setCountryOpen(false);
                            setCountryQuery("");
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                            active
                              ? "bg-sky-50 font-bold text-[#003b66]"
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <span className="text-xl leading-none">{c.flag}</span>
                            <span>{c.name}</span>
                          </span>
                          <span className="text-xs text-slate-400">{c.code}</span>
                        </button>
                      </li>
                    );
                  })
                )}
              </ul>
            </div>
          )}
        </div>

        {/* 3. Stars (5 Stars Interactive Select) */}
        <div>
          <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-600">
            Rate Your Experience (Stars) *
          </label>
          <div className="flex flex-col items-center rounded-2xl border border-slate-100 bg-[#f8fbfe] px-4 py-4 sm:flex-row sm:justify-between">
            <div
              className="flex items-center gap-2"
              onMouseLeave={() => setHoverRating(0)}
            >
              {[1, 2, 3, 4, 5].map((starValue) => {
                const filled = starValue <= activeStars;
                return (
                  <button
                    key={starValue}
                    type="button"
                    onClick={() => setRating(starValue)}
                    onMouseEnter={() => setHoverRating(starValue)}
                    aria-label={`${starValue} Star${starValue > 1 ? "s" : ""}`}
                    className="p-1 transition-transform duration-150 hover:scale-125 focus:outline-none"
                  >
                    <Star
                      className={`h-8 w-8 sm:h-9 sm:w-9 ${
                        filled
                          ? "fill-amber-400 text-amber-400 drop-shadow-sm"
                          : "text-slate-300"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <span className="mt-2 rounded-full bg-amber-50 px-3.5 py-1 text-xs font-extrabold text-amber-700 sm:mt-0">
              {activeStars} / 5 — {RATING_LABELS[activeStars]}
            </span>
          </div>
        </div>

        {/* 4. Feedback */}
        <div>
          <label className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-600">
            <span className="flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5 text-[#00a8f3]" />
              Your Feedback *
            </span>
            <span className="text-[11px] font-normal normal-case text-slate-400">
              {feedback.length} / 1200
            </span>
          </label>
          <textarea
            required
            rows={4}
            maxLength={1200}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Tell future travelers about your Sri Lanka trip, guide, hotels, and favorite moments..."
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className="ceygo-hero-btn inline-flex w-full items-center justify-center gap-2 rounded-full py-4 text-sm font-extrabold uppercase tracking-wider text-white transition hover:-translate-y-0.5 disabled:opacity-60"
        >
          <Send className="h-4 w-4 text-sky-300" />
          {submitting ? "Submitting Feedback..." : "Submit Feedback"}
        </button>
      </div>
    </form>
  );
}
