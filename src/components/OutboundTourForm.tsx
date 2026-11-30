"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import {
  User,
  Globe2,
  Search,
  ChevronDown,
  Send,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Users,
  Clock,
  Check,
  Plane,
} from "lucide-react";
import { COUNTRIES, type CountryOption } from "@/lib/countries";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function OutboundTourForm() {
  // User Info
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [selectedDialCountry, setSelectedDialCountry] =
    useState<CountryOption | null>(null);
  const [phone, setPhone] = useState("");

  // Tour Info
  const [selectedDestination, setSelectedDestination] =
    useState<CountryOption | null>(null);
  const [adults, setAdults] = useState("");
  const [children, setChildren] = useState("");
  const [days, setDays] = useState("");
  const [travelDate, setTravelDate] = useState("");

  // Honeypot
  const [website, setWebsite] = useState("");

  // Dropdown state
  const [destOpen, setDestOpen] = useState(false);
  const [destQuery, setDestQuery] = useState("");
  const [codeOpen, setCodeOpen] = useState(false);
  const [codeQuery, setCodeQuery] = useState("");

  const destDropdownRef = useRef<HTMLDivElement | null>(null);
  const codeDropdownRef = useRef<HTMLDivElement | null>(null);

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    referenceCode: string;
    message: string;
    destination: string;
    flag: string;
    days: number;
    travelDate: string;
    travelers: number;
  } | null>(null);

  // Close dropdowns on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        destDropdownRef.current &&
        !destDropdownRef.current.contains(event.target as Node)
      ) {
        setDestOpen(false);
      }
      if (
        codeDropdownRef.current &&
        !codeDropdownRef.current.contains(event.target as Node)
      ) {
        setCodeOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDestOpen(false);
        setCodeOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const destinationOptions = useMemo(
    () => [
      ...COUNTRIES.filter((c) => c.code !== "LK"),
      ...COUNTRIES.filter((c) => c.code === "LK"),
    ],
    []
  );

  const filteredDestinations = useMemo(() => {
    const q = destQuery.trim().toLowerCase();
    if (!q) return destinationOptions;
    return destinationOptions.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [destQuery, destinationOptions]);

  const filteredDialCodes = useMemo(() => {
    const q = codeQuery.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.dialCode.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [codeQuery]);

  // Field-by-field completion check (Send button only appears when all 9 are filled!)
  const fieldStatus = useMemo(() => {
    const adultsNum = adults.trim() === "" ? NaN : Number(adults);
    const childrenNum = children.trim() === "" ? NaN : Number(children);
    const daysNum = days.trim() === "" ? NaN : Number(days);

    const checks = {
      name: name.trim().length >= 2,
      email: EMAIL_REGEX.test(email.trim()),
      countryCode: Boolean(selectedDialCountry),
      phone: phone.trim().length >= 5,
      destination: Boolean(selectedDestination),
      adults: Number.isInteger(adultsNum) && adultsNum >= 1,
      children: Number.isInteger(childrenNum) && childrenNum >= 0,
      days: Number.isInteger(daysNum) && daysNum >= 1,
      travelDate: travelDate.trim().length > 0,
    };

    const completedCount = Object.values(checks).filter(Boolean).length;
    const totalFields = Object.keys(checks).length;

    return {
      checks,
      completedCount,
      totalFields,
      allFilled: completedCount === totalFields,
    };
  }, [
    name,
    email,
    selectedDialCountry,
    phone,
    selectedDestination,
    adults,
    children,
    days,
    travelDate,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fieldStatus.allFilled || !selectedDestination || !selectedDialCountry) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/public/outbound-tours", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          countryCode: selectedDialCountry.dialCode,
          phone: phone.trim(),
          destinationCountry: selectedDestination.name,
          destinationCountryCode: selectedDestination.code,
          destinationFlag: selectedDestination.flag,
          adults: Number(adults),
          children: Number(children),
          days: Number(days),
          travelDate,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit query. Please try again.");
      } else {
        setConfirmation({
          referenceCode: data.referenceCode,
          message: data.message,
          destination: selectedDestination.name,
          flag: selectedDestination.flag,
          days: Number(days),
          travelDate,
          travelers: Number(adults) + Number(children),
        });
        setName("");
        setEmail("");
        setSelectedDialCountry(null);
        setPhone("");
        setSelectedDestination(null);
        setAdults("");
        setChildren("");
        setDays("");
        setTravelDate("");
      }
    } catch {
      setError("Network error while sending your query. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div className="mx-auto max-w-2xl rounded-[2rem] border border-emerald-200 bg-white p-8 text-center shadow-xl sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h2 className="mt-5 text-2xl font-extrabold text-[#002b4d]">
          Outbound Tour Query Sent!
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          {confirmation.message}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-4 text-center sm:grid-cols-4">
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-400">
              Reference ID
            </p>
            <p className="mt-1 text-xs font-extrabold text-[#003b66] sm:text-sm">
              {confirmation.referenceCode}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-400">
              Destination
            </p>
            <p className="mt-1 text-xs font-extrabold text-[#003b66] sm:text-sm">
              {confirmation.flag} {confirmation.destination}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-400">
              Duration
            </p>
            <p className="mt-1 text-xs font-extrabold text-[#003b66] sm:text-sm">
              {confirmation.days} Days
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-400">
              Travel Date
            </p>
            <p className="mt-1 text-xs font-extrabold text-[#003b66] sm:text-sm">
              {confirmation.travelDate}
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setConfirmation(null)}
            className="rounded-full bg-[#003b66] px-7 py-3 text-sm font-bold text-white hover:bg-[#005582]"
          >
            Submit Another Query
          </button>
          <Link
            href="/tours"
            className="rounded-full border border-slate-200 px-6 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            Explore Sri Lanka Tours
          </Link>
        </div>
      </div>
    );
  }

  const progressPct = Math.round(
    (fieldStatus.completedCount / fieldStatus.totalFields) * 100
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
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

      {/* Completion Progress Bar */}
      <div className="rounded-3xl border border-sky-100 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span className="flex items-center gap-2 text-[#002b4d]">
            <Plane className="h-4 w-4 text-[#00a8f3]" />
            {fieldStatus.allFilled
              ? "All fields complete — ready to send your outbound tour query!"
              : "Fill in all fields below to reveal the Send button"}
          </span>
          <span
            className={`rounded-full px-3 py-1 ${
              fieldStatus.allFilled
                ? "bg-emerald-50 text-emerald-700"
                : "bg-sky-50 text-[#006c96]"
            }`}
          >
            {fieldStatus.completedCount} / {fieldStatus.totalFields} completed
          </span>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              fieldStatus.allFilled
                ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                : "bg-gradient-to-r from-[#003b66] to-[#00a8f3]"
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ====================================================================
          SECTION 1: USER INFO
      ==================================================================== */}
      <div
        className={`relative rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 ${
          codeOpen ? "z-40" : "z-20"
        }`}
      >
        <h2 className="flex items-center gap-2.5 text-xl font-extrabold text-[#002b4d]">
          <User className="h-5 w-5 text-[#00a8f3]" />
          User Info
        </h2>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          Share your contact information so our outbound travel specialists can send
          your customized holiday quotation.
        </p>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {/* Name */}
          <div>
            <label className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-600">
              <span>Name *</span>
              {fieldStatus.checks.name && (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              )}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
            />
          </div>

          {/* Email */}
          <div>
            <label className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-600">
              <span>Email *</span>
              {fieldStatus.checks.email && (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              )}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
            />
          </div>

          {/* Country Code (Searchable Dropdown with Flags) */}
          <div ref={codeDropdownRef} className="relative">
            <label className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-600">
              <span>Country Code *</span>
              {fieldStatus.checks.countryCode && (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              )}
            </label>
            <button
              type="button"
              onClick={() => {
                setCodeOpen((prev) => !prev);
                setDestOpen(false);
              }}
              aria-expanded={codeOpen}
              className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm outline-none transition hover:border-sky-300 focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
            >
              {selectedDialCountry ? (
                <span className="flex items-center gap-2.5 truncate font-semibold text-[#002b4d]">
                  <span className="text-lg leading-none">
                    {selectedDialCountry.flag}
                  </span>
                  <span>{selectedDialCountry.dialCode}</span>
                  <span className="truncate text-xs font-normal text-slate-500">
                    ({selectedDialCountry.name})
                  </span>
                </span>
              ) : (
                <span className="text-slate-400">
                  Select country code (e.g. 🇱🇰 +94)
                </span>
              )}
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                  codeOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {codeOpen && (
              <div className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_50px_rgba(0,35,62,0.18)] ring-1 ring-slate-200/80">
                <div className="border-b border-slate-100 p-2.5">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      autoFocus
                      value={codeQuery}
                      onChange={(e) => setCodeQuery(e.target.value)}
                      placeholder="Search country or dial code..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs outline-none focus:border-[#00a8f3] focus:bg-white"
                    />
                  </div>
                </div>
                <ul className="max-h-60 overflow-y-auto p-1.5">
                  {filteredDialCodes.length === 0 ? (
                    <li className="px-3 py-4 text-center text-xs text-slate-400">
                      No matching country code found
                    </li>
                  ) : (
                    filteredDialCodes.map((c) => {
                      const active = selectedDialCountry?.code === c.code;
                      return (
                        <li key={c.code}>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedDialCountry(c);
                              setCodeOpen(false);
                              setCodeQuery("");
                            }}
                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                              active
                                ? "bg-sky-50 font-bold text-[#003b66]"
                                : "text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            <span className="flex items-center gap-2.5 truncate">
                              <span className="text-lg leading-none">
                                {c.flag}
                              </span>
                              <span className="truncate">{c.name}</span>
                            </span>
                            <span className="ml-2 shrink-0 font-mono text-xs font-bold text-[#0076b3]">
                              {c.dialCode}
                            </span>
                          </button>
                        </li>
                      );
                    })
                  )}
                </ul>
              </div>
            )}
          </div>

          {/* Phone */}
          <div>
            <label className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-600">
              <span>Phone *</span>
              {fieldStatus.checks.phone && (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              )}
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="77 450 6928"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
            />
          </div>
        </div>
      </div>

      {/* ====================================================================
          SECTION 2: TOUR INFO
      ==================================================================== */}
      <div
        className={`relative rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 ${
          destOpen ? "z-40" : "z-10"
        }`}
      >
        <h2 className="flex items-center gap-2.5 text-xl font-extrabold text-[#002b4d]">
          <Globe2 className="h-5 w-5 text-[#00a8f3]" />
          Tour Info
        </h2>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          Choose your international destination country, travelers, trip duration,
          and preferred travel date.
        </p>

        <div className="mt-6 space-y-5">
          {/* Destination Country — Searchable Dropdown with Country Flags */}
          <div ref={destDropdownRef} className="relative">
            <label className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-600">
              <span>Country (Destination) *</span>
              {fieldStatus.checks.destination && (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              )}
            </label>
            <button
              type="button"
              onClick={() => {
                setDestOpen((prev) => !prev);
                setCodeOpen(false);
              }}
              aria-expanded={destOpen}
              className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-left text-sm outline-none transition hover:border-sky-300 focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
            >
              {selectedDestination ? (
                <span className="flex items-center gap-3 font-bold text-[#002b4d]">
                  <span className="text-2xl leading-none">
                    {selectedDestination.flag}
                  </span>
                  <span>{selectedDestination.name}</span>
                  <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-[#0076b3]">
                    {selectedDestination.code}
                  </span>
                </span>
              ) : (
                <span className="text-slate-400">
                  Search & select destination country...
                </span>
              )}
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                  destOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {destOpen && (
              <div className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_50px_rgba(0,35,62,0.18)] ring-1 ring-slate-200/80">
                <div className="border-b border-slate-100 p-3">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      autoFocus
                      value={destQuery}
                      onChange={(e) => setDestQuery(e.target.value)}
                      placeholder="Search country by name (e.g. UAE, Japan, Switzerland, Maldives)..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#00a8f3] focus:bg-white"
                    />
                  </div>
                </div>
                <ul className="max-h-64 overflow-y-auto p-2">
                  {filteredDestinations.length === 0 ? (
                    <li className="px-4 py-6 text-center text-xs text-slate-400">
                      No country matched &ldquo;{destQuery}&rdquo;
                    </li>
                  ) : (
                    filteredDestinations.map((country) => {
                      const active = selectedDestination?.code === country.code;
                      return (
                        <li key={country.code}>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedDestination(country);
                              setDestOpen(false);
                              setDestQuery("");
                            }}
                            className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition ${
                              active
                                ? "bg-sky-50 font-bold text-[#003b66]"
                                : "text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            <span className="flex items-center gap-3">
                              <span className="text-2xl leading-none">
                                {country.flag}
                              </span>
                              <span>{country.name}</span>
                            </span>
                            <span className="text-xs font-semibold text-slate-400">
                              {country.code}
                            </span>
                          </button>
                        </li>
                      );
                    })
                  )}
                </ul>
              </div>
            )}
          </div>

          {/* Numeric & Date Fields */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {/* Adults */}
            <div>
              <label className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-[#00a8f3]" />
                  Adults *
                </span>
                {fieldStatus.checks.adults && (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                )}
              </label>
              <input
                type="number"
                required
                min={1}
                max={100}
                step={1}
                value={adults}
                onChange={(e) => setAdults(e.target.value)}
                placeholder="e.g. 2"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
              />
            </div>

            {/* Children */}
            <div>
              <label className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-[#00a8f3]" />
                  Children *
                </span>
                {fieldStatus.checks.children && (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                )}
              </label>
              <input
                type="number"
                required
                min={0}
                max={50}
                step={1}
                value={children}
                onChange={(e) => setChildren(e.target.value)}
                placeholder="e.g. 0"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
              />
            </div>

            {/* How many days */}
            <div>
              <label className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-[#00a8f3]" />
                  How many days *
                </span>
                {fieldStatus.checks.days && (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                )}
              </label>
              <input
                type="number"
                required
                min={1}
                max={90}
                step={1}
                value={days}
                onChange={(e) => setDays(e.target.value)}
                placeholder="e.g. 7"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
              />
            </div>

            {/* Date */}
            <div>
              <label className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-[#00a8f3]" />
                  Date *
                </span>
                {fieldStatus.checks.travelDate && (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                )}
              </label>
              <input
                type="date"
                required
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ====================================================================
          SEND BUTTON — Strictly visible ONLY after all fields are filled!
      ==================================================================== */}
      {fieldStatus.allFilled && (
        <div className="animate-ceygo-hero-1 flex justify-center sm:justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="ceygo-hero-btn inline-flex w-full items-center justify-center gap-2.5 rounded-full px-10 py-4 text-sm font-extrabold uppercase tracking-wider text-white transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-60 sm:w-auto sm:text-base"
          >
            <Send className="h-4 w-4 text-sky-300" />
            {submitting ? "Sending Query..." : "Send"}
          </button>
        </div>
      )}
    </form>
  );
}
