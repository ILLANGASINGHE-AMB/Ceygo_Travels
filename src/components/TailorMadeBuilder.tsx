"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Calendar,
  Users,
  Sliders,
  Hotel,
  Wallet,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Send,
  Phone,
  Mail,
  MessageCircle,
} from "lucide-react";

const ACCOMMODATION_OPTIONS = [
  {
    name: "Boutique & Heritage",
    desc: "Charming colonial bungalows, intimate eco-boutiques & character stays",
  },
  {
    name: "3–4 Star Comfort",
    desc: "Well-reviewed contemporary resorts with scenic pools & breakfast",
  },
  {
    name: "5-Star Luxury",
    desc: "Iconic luxury hotels, Relais & Châteaux estates & private pool villas",
  },
  {
    name: "Eco Lodges & Glamping",
    desc: "Immersive safari tented camps & serene jungle sanctuaries",
  },
];

const ACTIVITIES_LIST = [
  "Sigiriya Sunrise Climb",
  "Scenic Kandy–Ella Train",
  "Yala Leopard 4x4 Safari",
  "Udawalawe Elephant Safari",
  "Mirissa Whale Watching",
  "Galle Dutch Fort Walk",
  "Ceylon Tea Estate Tasting",
  "Ayurveda Wellness & Spa",
  "Traditional Sri Lankan Cooking Class",
  "Madu River Mangrove Boat Safari",
  "Surfing & Snorkeling Lessons",
  "Horton Plains / Ella Hiking",
];

function getDefaultDates() {
  const start = new Date();
  start.setDate(start.getDate() + 30);
  const end = new Date(start);
  end.setDate(end.getDate() + 8);
  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
  };
}

export function TailorMadeBuilder() {
  const defaults = useMemo(() => getDefaultDates(), []);

  const [arrivalDate, setArrivalDate] = useState(defaults.start);
  const [departureDate, setDepartureDate] = useState(defaults.end);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);

  const [interests, setInterests] = useState({
    culture: 70,
    wildlife: 65,
    beaches: 80,
    adventure: 50,
  });

  const [accommodationType, setAccommodationType] = useState(
    "Boutique & Heritage"
  );
  const [budgetCurrency, setBudgetCurrency] = useState("USD");
  const [budgetAmount, setBudgetAmount] = useState("2500");
  const [transportPreference, setTransportPreference] = useState(
    "Private AC Sedan / SUV with Chauffeur-Guide"
  );
  const [mealPlan, setMealPlan] = useState("Bed & Breakfast");
  const [guideLanguage, setGuideLanguage] = useState("English");
  const [requestedActivities, setRequestedActivities] = useState<string[]>([
    "Scenic Kandy–Ella Train",
    "Sigiriya Sunrise Climb",
    "Galle Dutch Fort Walk",
  ]);
  const [preferredContact, setPreferredContact] = useState<
    "WhatsApp" | "Email" | "Phone Call"
  >("WhatsApp");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [specialRequirements, setSpecialRequirements] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    referenceCode: string;
    totalNights: number;
    totalTravelers: number;
    message: string;
  } | null>(null);

  const totalNights = useMemo(() => {
    const s = new Date(arrivalDate);
    const e = new Date(departureDate);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e < s) {
      return 0;
    }
    return Math.max(1, Math.round((e.getTime() - s.getTime()) / 86_400_000));
  }, [arrivalDate, departureDate]);

  const totalTravelers = adults + children + infants;

  const toggleActivity = (activity: string) => {
    setRequestedActivities((prev) =>
      prev.includes(activity)
        ? prev.filter((item) => item !== activity)
        : [...prev, activity]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!privacyAccepted) {
      setError("Please confirm you have read our Privacy Policy before submitting.");
      return;
    }
    if (totalNights <= 0) {
      setError("Departure date must be on or after your arrival date.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/public/tailor-made", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          arrivalDate,
          departureDate,
          adults,
          children,
          infants,
          interests,
          accommodationType,
          budgetAmount: budgetAmount.trim() ? Number(budgetAmount) : null,
          budgetCurrency,
          transportPreference,
          mealPlan,
          guideLanguage,
          requestedActivities,
          preferredContact,
          name,
          email,
          phone,
          country,
          specialRequirements,
          privacyAccepted,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit request. Please check your entries.");
      } else {
        setConfirmation({
          referenceCode: data.referenceCode,
          totalNights: data.totalNights,
          totalTravelers: data.totalTravelers,
          message: data.message,
        });
      }
    } catch {
      setError("Network error while submitting your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div className="mx-auto max-w-2xl rounded-[2rem] border border-emerald-200 bg-white p-10 text-center shadow-xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h2 className="mt-5 text-2xl font-extrabold text-[#002b4d]">
          Your Tailor-Made Request Is Confirmed!
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          {confirmation.message}
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl bg-slate-50 p-4 text-center">
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-400">
              Reference ID
            </p>
            <p className="mt-1 text-sm font-extrabold text-[#003b66]">
              {confirmation.referenceCode}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-400">
              Duration
            </p>
            <p className="mt-1 text-sm font-extrabold text-[#003b66]">
              {confirmation.totalNights} Nights
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-400">
              Travelers
            </p>
            <p className="mt-1 text-sm font-extrabold text-[#003b66]">
              {confirmation.totalTravelers} Guests
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/tours"
            className="rounded-full bg-[#003b66] px-6 py-3 text-sm font-bold text-white hover:bg-[#005582]"
          >
            Browse Curated Tours
          </Link>
          <button
            type="button"
            onClick={() => setConfirmation(null)}
            className="rounded-full border border-slate-200 px-6 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            Submit Another Request
          </button>
        </div>
      </div>
    );
  }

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

      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Section 1: Dates & Group Size */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2.5 text-xl font-extrabold text-[#002b4d]">
            <Calendar className="h-5 w-5 text-[#00a8f3]" />
            1. Travel Dates & Group Size
          </h2>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-sky-50 px-3.5 py-1 text-xs font-bold text-[#005791]">
              {totalNights > 0 ? `${totalNights + 1} Days / ${totalNights} Nights` : "Select valid dates"}
            </span>
            <span className="rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-700">
              {totalTravelers} {totalTravelers === 1 ? "Traveler" : "Travelers"} Total
            </span>
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
              Arrival Date in Sri Lanka *
            </label>
            <input
              type="date"
              required
              value={arrivalDate}
              onChange={(e) => setArrivalDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
              Departure Date *
            </label>
            <input
              type="date"
              required
              min={arrivalDate}
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
            />
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Adults (12+ yrs)", value: adults, set: setAdults, min: 1 },
            { label: "Children (2–11 yrs)", value: children, set: setChildren, min: 0 },
            { label: "Infants (under 2)", value: infants, set: setInfants, min: 0 },
          ].map((group) => (
            <div
              key={group.label}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5"
            >
              <div>
                <p className="text-xs font-bold text-slate-600">{group.label}</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => group.set(Math.max(group.min, group.value - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 bg-white font-bold text-slate-700 hover:border-[#00a8f3]"
                  aria-label={`Decrease ${group.label}`}
                >
                  −
                </button>
                <span className="w-5 text-center text-sm font-extrabold text-[#002b4d]">
                  {group.value}
                </span>
                <button
                  type="button"
                  onClick={() => group.set(group.value + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 bg-white font-bold text-slate-700 hover:border-[#00a8f3]"
                  aria-label={`Increase ${group.label}`}
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 2: Experience Preferences Sliders */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="flex items-center gap-2.5 text-xl font-extrabold text-[#002b4d]">
          <Sliders className="h-5 w-5 text-[#00a8f3]" />
          2. Your Travel Interest Mix
        </h2>
        <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
          Slide each theme from 0% (skip) to 100% (top priority) so our specialists
          balance your Sri Lanka route accordingly.
        </p>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {(
            [
              { key: "culture", label: "Culture, Ancient Cities & Heritage" },
              { key: "wildlife", label: "Wildlife Safaris & National Parks" },
              { key: "beaches", label: "Tropical Beaches & Coastal Relaxation" },
              { key: "adventure", label: "Highland Hiking, Rail & Adventure" },
            ] as const
          ).map((slider) => (
            <div
              key={slider.key}
              className="rounded-2xl border border-slate-100 bg-[#f8fbfe] p-4"
            >
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-[#002b4d]">{slider.label}</span>
                <span className="rounded-full bg-[#003b66] px-2.5 py-0.5 text-xs font-bold text-white">
                  {interests[slider.key]}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={interests[slider.key]}
                onChange={(e) =>
                  setInterests((prev) => ({
                    ...prev,
                    [slider.key]: Number(e.target.value),
                  }))
                }
                className="mt-3 h-2 w-full cursor-pointer accent-[#00a8f3]"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: Accommodation, Budget & Logistics */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="flex items-center gap-2.5 text-xl font-extrabold text-[#002b4d]">
          <Hotel className="h-5 w-5 text-[#00a8f3]" />
          3. Accommodation Tier, Budget & Comfort
        </h2>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {ACCOMMODATION_OPTIONS.map((opt) => {
            const active = accommodationType === opt.name;
            return (
              <button
                key={opt.name}
                type="button"
                onClick={() => setAccommodationType(opt.name)}
                className={`rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-[#00a8f3] bg-sky-50/70 ring-2 ring-sky-100"
                    : "border-slate-200 hover:border-sky-200"
                }`}
              >
                <p className="text-sm font-bold text-[#002b4d]">{opt.name}</p>
                <p className="mt-1 text-xs text-slate-600">{opt.desc}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600">
              <Wallet className="h-3.5 w-3.5 text-[#00a8f3]" />
              Approximate Total Budget (Optional)
            </label>
            <div className="flex gap-2">
              <select
                value={budgetCurrency}
                onChange={(e) => setBudgetCurrency(e.target.value)}
                aria-label="Budget currency"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm font-bold text-[#002b4d]"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="AUD">AUD (A$)</option>
                <option value="LKR">LKR (Rs)</option>
              </select>
              <input
                type="number"
                min={0}
                step={100}
                value={budgetAmount}
                onChange={(e) => setBudgetAmount(e.target.value)}
                placeholder="e.g. 2500"
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00a8f3]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
              Preferred Meal Plan
            </label>
            <select
              value={mealPlan}
              onChange={(e) => setMealPlan(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00a8f3]"
            >
              <option>Bed & Breakfast</option>
              <option>Half Board (Breakfast & Dinner)</option>
              <option>Full Board (All Meals)</option>
              <option>Flexible / Recommend Best Option</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
              Vehicle & Transport Style
            </label>
            <select
              value={transportPreference}
              onChange={(e) => setTransportPreference(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00a8f3]"
            >
              <option>Private AC Sedan / SUV with Chauffeur-Guide</option>
              <option>Private High-Roof Luxury Van (Families / Groups)</option>
              <option>Luxury Executive Vehicle + Domestic Seaplane Add-on</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
              Preferred Guide Language
            </label>
            <select
              value={guideLanguage}
              onChange={(e) => setGuideLanguage(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00a8f3]"
            >
              <option>English</option>
              <option>German</option>
              <option>French</option>
              <option>Spanish</option>
              <option>Italian</option>
              <option>Russian</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section 4: Requested Activities & Add-ons */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="flex items-center gap-2.5 text-xl font-extrabold text-[#002b4d]">
          <Sparkles className="h-5 w-5 text-[#00a8f3]" />
          4. Must-Do Experiences & Add-ons
        </h2>
        <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
          Select any activities you would love included in your itinerary.
        </p>

        <div className="mt-5 flex flex-wrap gap-2.5">
          {ACTIVITIES_LIST.map((activity) => {
            const selected = requestedActivities.includes(activity);
            return (
              <button
                key={activity}
                type="button"
                onClick={() => toggleActivity(activity)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  selected
                    ? "bg-[#003b66] text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-sky-50 hover:text-[#006c96]"
                }`}
              >
                {selected ? "✓ " : "+ "}
                {activity}
              </button>
            );
          })}
        </div>
      </div>

      {/* Section 5: Preferred Contact & Personal Information */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="flex items-center gap-2.5 text-xl font-extrabold text-[#002b4d]">
          <Users className="h-5 w-5 text-[#00a8f3]" />
          5. Your Contact Details
        </h2>

        <div className="mt-5">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600">
            Preferred Contact Method
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {(
              [
                { value: "WhatsApp", icon: MessageCircle },
                { value: "Email", icon: Mail },
                { value: "Phone Call", icon: Phone },
              ] as const
            ).map((method) => {
              const Icon = method.icon;
              const active = preferredContact === method.value;
              return (
                <button
                  key={method.value}
                  type="button"
                  onClick={() => setPreferredContact(method.value)}
                  className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-bold transition ${
                    active
                      ? "border-[#00a8f3] bg-sky-50 text-[#003b66]"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon className="h-4 w-4 text-[#00a8f3]" />
                  {method.value}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00a8f3]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00a8f3]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
              Phone / WhatsApp Number *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+44 / +61 / +1 / +94..."
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00a8f3]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
              Country of Residence *
            </label>
            <input
              type="text"
              required
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="e.g., United Kingdom, Australia"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00a8f3]"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
            Special Requirements, Celebrations, Dietary Needs or Notes
          </label>
          <textarea
            rows={4}
            value={specialRequirements}
            onChange={(e) => setSpecialRequirements(e.target.value)}
            placeholder="Honeymoon celebration, dietary preferences, mobility needs, specific hotels you already love..."
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00a8f3]"
          />
        </div>

        <label className="mt-5 flex cursor-pointer items-start gap-3 text-xs text-slate-600 sm:text-sm">
          <input
            type="checkbox"
            checked={privacyAccepted}
            onChange={(e) => setPrivacyAccepted(e.target.checked)}
            className="mt-1 h-4 w-4 rounded accent-[#00a8f3]"
          />
          <span>
            I agree that CeyGo Travels may use the details above to prepare my
            custom itinerary proposal in accordance with the{" "}
            <Link
              href="/privacy-policy"
              className="font-semibold text-[#006c96] underline"
            >
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link
              href="/terms-and-conditions"
              className="font-semibold text-[#006c96] underline"
            >
              Terms & Conditions
            </Link>
            .
          </span>
        </label>

        <div className="mt-7">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#003b66] to-[#0076b3] px-9 py-4 text-sm font-extrabold uppercase tracking-wider text-white shadow-lg shadow-sky-900/20 transition hover:from-[#004f85] hover:to-[#0095de] disabled:opacity-60 sm:w-auto"
          >
            <Send className="h-4 w-4" />
            {submitting
              ? "Submitting Your Custom Brief..."
              : "Submit Tailor-Made Tour Request"}
          </button>
        </div>
      </div>
    </form>
  );
}
