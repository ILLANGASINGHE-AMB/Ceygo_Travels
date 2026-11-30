"use client";

import { useState } from "react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";

interface InquiryFormProps {
  tourSlug?: string;
  tourTitle?: string;
  defaultSubject?: string;
  submitLabel?: string;
  compact?: boolean;
}

export function InquiryForm({
  tourSlug = "",
  tourTitle = "",
  defaultSubject = "Sri Lanka Travel Inquiry",
  submitLabel = "Send Inquiry",
  compact = false,
}: InquiryFormProps) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    country: "",
    subject: tourTitle ? `Inquiry: ${tourTitle}` : defaultSubject,
    message: "",
    website: "", // honeypot
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    referenceCode: string;
    message: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/public/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          tourSlug,
          tourTitle,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send inquiry. Please try again.");
      } else {
        setSuccess({
          referenceCode: data.referenceCode,
          message: data.message,
        });
        setForm({
          name: "",
          email: "",
          phone: "",
          country: "",
          subject: tourTitle ? `Inquiry: ${tourTitle}` : defaultSubject,
          message: "",
          website: "",
        });
      }
    } catch {
      setError("Network error while sending inquiry. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h3 className="mt-4 text-xl font-bold text-emerald-950">
          Inquiry Received!
        </h3>
        <p className="mt-2 text-sm text-emerald-800">{success.message}</p>
        <div className="mt-4 inline-block rounded-full bg-white px-4 py-1.5 text-xs font-bold text-emerald-900 shadow-sm ring-1 ring-emerald-200">
          Reference ID: {success.referenceCode}
        </div>
        <div className="mt-6">
          <button
            type="button"
            onClick={() => setSuccess(null)}
            className="text-sm font-semibold text-[#005582] underline underline-offset-2 hover:text-[#00a8f3]"
          >
            Send another message
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Honeypot anti-spam trap */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={form.website}
        onChange={(e) => setForm({ ...form, website: e.target.value })}
        className="hidden"
        aria-hidden="true"
      />

      {error && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className={`grid gap-4 ${compact ? "sm:grid-cols-2" : "md:grid-cols-2"}`}>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your name"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
          />
        </div>
      </div>

      <div className={`grid gap-4 ${compact ? "sm:grid-cols-2" : "md:grid-cols-2"}`}>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
            Phone / WhatsApp
          </label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+94 / international number"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
            Country / Location
          </label>
          <input
            type="text"
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
            placeholder="e.g., United Kingdom, Germany"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
          Your Message & Travel Plans *
        </label>
        <textarea
          required
          rows={compact ? 4 : 5}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Tell us your preferred dates, group size, interests, or questions..."
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#003b66] to-[#006c96] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-900/20 transition hover:from-[#004f85] hover:to-[#0086c9] disabled:opacity-60 sm:w-auto"
      >
        <Send className="h-4 w-4" />
        {loading ? "Sending Inquiry..." : submitLabel}
      </button>
    </form>
  );
}
