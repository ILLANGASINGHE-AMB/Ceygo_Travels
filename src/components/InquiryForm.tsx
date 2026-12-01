"use client";

import { useId, useState } from "react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";

interface InquiryFormProps {
  tourSlug?: string;
  tourTitle?: string;
  defaultSubject?: string;
  submitLabel?: string;
  compact?: boolean;
  variant?: "default" | "editorial";
  entranceReady?: boolean;
}

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function InquiryForm({
  tourSlug = "",
  tourTitle = "",
  defaultSubject = "Sri Lanka Travel Inquiry",
  submitLabel = "Send Inquiry",
  compact = false,
  variant = "default",
  entranceReady = true,
}: InquiryFormProps) {
  const baseId = useId();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    country: "",
    subject: tourTitle ? `Inquiry: ${tourTitle}` : defaultSubject,
    message: "",
    website: "", // honeypot
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    referenceCode: string;
    message: string;
  } | null>(null);

  const isEditorial = variant === "editorial";

  const validateEditorialFields = (): boolean => {
    const nextErrors: FieldErrors = {};
    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedMessage = form.message.trim();

    if (trimmedName.length < 2) {
      nextErrors.name = "Please enter your full name.";
    }
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!trimmedMessage) {
      nextErrors.message = "Please tell us about your travel plans.";
    } else if (trimmedMessage.length < 10) {
      nextErrors.message =
        "Please share a few details about your travel plans (at least 10 characters).";
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const clearFieldError = (field: keyof FieldErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isEditorial && !validateEditorialFields()) {
      return;
    }

    setLoading(true);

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
        setFieldErrors({});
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
    if (isEditorial) {
      return (
        <div
          role="status"
          aria-live="polite"
          className="mx-auto max-w-[620px] py-10 text-center"
        >
          <h3 className="text-[clamp(24px,2.6vw,34px)] font-extrabold leading-[1.18] tracking-[-0.02em] text-[#073A48]">
            Thank you for your inquiry.
          </h3>
          <p className="mx-auto mt-3.5 max-w-[460px] text-[16px] leading-[1.6] text-[#647477]">
            Our team will be in touch to help you plan your next journey.
          </p>
          {success.referenceCode && (
            <p className="mt-4 text-[12px] font-semibold uppercase tracking-[1.5px] text-[#087F8C]">
              Reference · {success.referenceCode}
            </p>
          )}
          <div className="mt-8">
            <button
              type="button"
              onClick={() => setSuccess(null)}
              className="cursor-pointer text-[14px] font-semibold text-[#073A48] underline underline-offset-4 transition-colors duration-200 hover:text-[#087F8C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087F8C]"
            >
              Send another inquiry
            </button>
          </div>
        </div>
      );
    }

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

  if (isEditorial) {
    const nameId = `${baseId}-name`;
    const emailId = `${baseId}-email`;
    const phoneId = `${baseId}-phone`;
    const countryId = `${baseId}-country`;
    const messageId = `${baseId}-message`;

    const inputBaseClass =
      "min-h-[48px] w-full rounded-none border-0 border-b bg-transparent px-0 py-[12px] text-[16px] font-normal text-[#073A48] placeholder:text-[#647477] shadow-none outline-none transition-colors duration-200 focus-visible:bg-[#087F8C]/[0.025]";

    const stageStyle = (delayMs: number): React.CSSProperties => ({
      opacity: entranceReady ? 1 : 0,
      transform: entranceReady ? "translateY(0)" : "translateY(12px)",
      transition: `opacity 480ms ease-out ${delayMs}ms, transform 480ms ease-out ${delayMs}ms`,
    });

    return (
      <form noValidate onSubmit={handleSubmit} aria-live="polite">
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
          <p
            role="alert"
            className="mb-6 text-center text-[14px] font-medium text-[#B42318]"
          >
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 gap-y-5 md:grid-cols-2 md:gap-x-8 md:gap-y-5 lg:gap-x-[48px] lg:gap-y-[20px]">
          {/* Stage 4: Row 1 — 01 Full name & 02 Email address */}
          <div className="group flex flex-col text-left" style={stageStyle(210)}>
            <label htmlFor={nameId} className="flex items-baseline">
              <span className="mr-[9px] text-[11.5px] font-semibold tracking-[0.5px] text-[#087F8C]">
                01 /
              </span>
              <span className="text-[14.5px] font-semibold text-[#073A48] transition-colors duration-200 group-focus-within:text-[#087F8C]">
                Full name
              </span>
              <span
                aria-hidden="true"
                className="ml-1 text-[13px] font-medium text-[#087F8C]"
              >
                *
              </span>
            </label>

            <div className="relative mt-[8px]">
              <input
                id={nameId}
                name="name"
                type="text"
                required
                autoComplete="name"
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? `${nameId}-error` : undefined}
                value={form.name}
                onChange={(e) => {
                  setForm({ ...form, name: e.target.value });
                  clearFieldError("name");
                }}
                placeholder="Enter your full name"
                className={`${inputBaseClass} ${
                  fieldErrors.name
                    ? "border-[#B42318]/80"
                    : "border-[#073A48]/35 focus:border-[#087F8C]"
                }`}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-[#087F8C] transition-transform duration-[220ms] ease-out group-focus-within:scale-x-100"
              />
            </div>

            <div className="min-h-[18px] pt-1">
              {fieldErrors.name && (
                <p
                  id={`${nameId}-error`}
                  role="alert"
                  className="text-[12.5px] font-medium text-[#B42318]"
                >
                  {fieldErrors.name}
                </p>
              )}
            </div>
          </div>

          <div className="group flex flex-col text-left" style={stageStyle(210)}>
            <label htmlFor={emailId} className="flex items-baseline">
              <span className="mr-[9px] text-[11.5px] font-semibold tracking-[0.5px] text-[#087F8C]">
                02 /
              </span>
              <span className="text-[14.5px] font-semibold text-[#073A48] transition-colors duration-200 group-focus-within:text-[#087F8C]">
                Email address
              </span>
              <span
                aria-hidden="true"
                className="ml-1 text-[13px] font-medium text-[#087F8C]"
              >
                *
              </span>
            </label>

            <div className="relative mt-[8px]">
              <input
                id={emailId}
                name="email"
                type="email"
                required
                autoComplete="email"
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? `${emailId}-error` : undefined}
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  clearFieldError("email");
                }}
                placeholder="Enter your email address"
                className={`${inputBaseClass} ${
                  fieldErrors.email
                    ? "border-[#B42318]/80"
                    : "border-[#073A48]/35 focus:border-[#087F8C]"
                }`}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-[#087F8C] transition-transform duration-[220ms] ease-out group-focus-within:scale-x-100"
              />
            </div>

            <div className="min-h-[18px] pt-1">
              {fieldErrors.email && (
                <p
                  id={`${emailId}-error`}
                  role="alert"
                  className="text-[12.5px] font-medium text-[#B42318]"
                >
                  {fieldErrors.email}
                </p>
              )}
            </div>
          </div>

          {/* Stage 5: Remaining Fields — 03 Phone, 04 Country, 05 Travel plans */}
          <div className="group flex flex-col text-left" style={stageStyle(290)}>
            <label htmlFor={phoneId} className="flex items-baseline">
              <span className="mr-[9px] text-[11.5px] font-semibold tracking-[0.5px] text-[#087F8C]">
                03 /
              </span>
              <span className="text-[14.5px] font-semibold text-[#073A48] transition-colors duration-200 group-focus-within:text-[#087F8C]">
                Phone number
              </span>
            </label>

            <div className="relative mt-[8px]">
              <input
                id={phoneId}
                name="phone"
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Include your country code"
                className={`${inputBaseClass} border-[#073A48]/35 focus:border-[#087F8C]`}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-[#087F8C] transition-transform duration-[220ms] ease-out group-focus-within:scale-x-100"
              />
            </div>

            <div className="min-h-[18px] pt-1" aria-hidden="true" />
          </div>

          <div className="group flex flex-col text-left" style={stageStyle(290)}>
            <label htmlFor={countryId} className="flex items-baseline">
              <span className="mr-[9px] text-[11.5px] font-semibold tracking-[0.5px] text-[#087F8C]">
                04 /
              </span>
              <span className="text-[14.5px] font-semibold text-[#073A48] transition-colors duration-200 group-focus-within:text-[#087F8C]">
                Country
              </span>
            </label>

            <div className="relative mt-[8px]">
              <input
                id={countryId}
                name="country"
                type="text"
                autoComplete="country-name"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                placeholder="Country of residence"
                className={`${inputBaseClass} border-[#073A48]/35 focus:border-[#087F8C]`}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-[#087F8C] transition-transform duration-[220ms] ease-out group-focus-within:scale-x-100"
              />
            </div>

            <div className="min-h-[18px] pt-1" aria-hidden="true" />
          </div>

          <div
            className="group flex flex-col text-left md:col-span-2"
            style={stageStyle(340)}
          >
            <label htmlFor={messageId} className="flex items-baseline">
              <span className="mr-[9px] text-[11.5px] font-semibold tracking-[0.5px] text-[#087F8C]">
                05 /
              </span>
              <span className="text-[14.5px] font-semibold text-[#073A48] transition-colors duration-200 group-focus-within:text-[#087F8C]">
                Your travel plans
              </span>
              <span
                aria-hidden="true"
                className="ml-1 text-[13px] font-medium text-[#087F8C]"
              >
                *
              </span>
            </label>

            <div className="relative mt-[8px]">
              <textarea
                id={messageId}
                name="message"
                required
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.message)}
                aria-describedby={
                  fieldErrors.message ? `${messageId}-error` : undefined
                }
                value={form.message}
                onChange={(e) => {
                  setForm({ ...form, message: e.target.value });
                  clearFieldError("message");
                }}
                placeholder="Tell us about your preferred destinations, travel dates and interests."
                className={`min-h-[112px] w-full resize-y rounded-none border-0 border-b bg-transparent px-0 py-[12px] text-[16px] font-normal leading-[1.6] text-[#073A48] placeholder:text-[#647477] shadow-none outline-none transition-colors duration-200 focus-visible:bg-[#087F8C]/[0.025] ${
                  fieldErrors.message
                    ? "border-[#B42318]/80"
                    : "border-[#073A48]/35 focus:border-[#087F8C]"
                }`}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-[#087F8C] transition-transform duration-[220ms] ease-out group-focus-within:scale-x-100"
              />
            </div>

            <div className="min-h-[18px] pt-1">
              {fieldErrors.message && (
                <p
                  id={`${messageId}-error`}
                  role="alert"
                  className="text-[12.5px] font-medium text-[#B42318]"
                >
                  {fieldErrors.message}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Stage 6: Centered Compact Submit Button & Minimal Caption */}
        <div
          className="mt-[20px] flex flex-col items-center sm:mt-[22px]"
          style={stageStyle(410)}
        >
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-[51px] w-full cursor-pointer items-center justify-center rounded-[4px] border border-transparent bg-[#073A48] px-[32px] text-[15px] font-semibold tracking-[0.2px] text-[#F7F6F2] shadow-none transition-all duration-[250ms] ease-out hover:bg-[#087F8C] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087F8C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F6F2] disabled:pointer-events-none disabled:opacity-70 sm:w-auto sm:min-w-[220px]"
          >
            {loading ? "Sending Inquiry..." : "Send Travel Inquiry"}
          </button>

          <p className="mt-[14px] text-center text-[12.5px] font-normal text-[#647477]">
            A personal approach to every journey.
          </p>
        </div>
      </form>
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
