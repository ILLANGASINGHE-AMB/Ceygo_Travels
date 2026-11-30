import Link from "next/link";
import type { Metadata } from "next";
import {
  ChevronRight,
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  ExternalLink,
} from "lucide-react";
import { getDatabase } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { InquiryForm } from "@/components/InquiryForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact CeyGo Travels in Galle, Sri Lanka via phone, WhatsApp, email, or our inquiry form to start planning your island getaway.",
};

export default async function ContactPage() {
  const { settings } = await getDatabase();
  const copy = settings.pageCopy.contact;
  const phoneHref = `tel:${settings.phone.replace(/[^+\d]/g, "")}`;
  const waHref = `https://wa.me/${settings.whatsapp.replace(/[^\d]/g, "")}`;

  return (
    <PublicShell settings={settings}>
      {/* 6.1 Page Header */}
      <section className="relative overflow-hidden bg-[#00233e] pb-20 pt-36 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/tours/mirissa-coast.jpg"
          alt="Southern coast of Sri Lanka"
          className="animate-ceygo-kenburns absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#00233e]/80 via-[#002e54]/75 to-[#00233e]/95" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="animate-ceygo-hero-1 mb-4 flex items-center gap-1.5 text-xs font-semibold text-sky-200"
          >
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-white">Contact Us</span>
          </nav>
          <h1 className="animate-ceygo-hero-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
            {copy.heroTitle}
          </h1>
          <p className="animate-ceygo-hero-3 mt-4 max-w-2xl text-base text-sky-100 sm:text-lg">
            {copy.heroSubtitle}
          </p>
        </div>
      </section>

      {/* 6.2 - 6.4 Contact Form & Verified Information */}
      <section className="bg-[#f4f9fc] py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Contact Details Cards */}
          <div className="min-w-0 space-y-5 lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
              <h2 className="text-xl font-extrabold text-[#002b4d]">
                {copy.channelsTitle}
              </h2>
              <div className="mt-6 space-y-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-[#0076b3]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-slate-400">
                      Office Address
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {settings.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-[#0076b3]">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-slate-400">
                      Telephone
                    </p>
                    <a
                      href={phoneHref}
                      className="mt-1 block text-base font-extrabold text-[#003b66] hover:text-[#00a8f3]"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-[#0076b3]">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-slate-400">
                      Email
                    </p>
                    <a
                      href={`mailto:${settings.email}`}
                      className="mt-1 block text-sm font-bold text-[#003b66] hover:text-[#00a8f3]"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-100">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  {copy.whatsappCtaLabel}
                </a>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
              <h3 className="flex items-center gap-2 text-lg font-extrabold text-[#002b4d]">
                <Clock className="h-5 w-5 text-[#00a8f3]" />
                {copy.hoursTitle}
              </h3>
              <ul className="mt-4 space-y-3">
                {settings.workingHours.map((h) => (
                  <li
                    key={h.days}
                    className="flex flex-col justify-between rounded-2xl bg-slate-50 px-4 py-3 sm:flex-row sm:items-center"
                  >
                    <span className="text-sm font-bold text-[#002b4d]">
                      {h.days}
                    </span>
                    <span className="text-xs font-medium text-slate-600">
                      {h.hours}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Contact Form */}
          <div className="min-w-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-10 lg:col-span-7">
            <h2 className="text-2xl font-extrabold text-[#002b4d]">
              {copy.formTitle}
            </h2>
            <p className="mt-2 text-sm text-slate-600">{copy.formSubtitle}</p>
            <div className="mt-6">
              <InquiryForm submitLabel={copy.formSubmitLabel} />
            </div>
          </div>
        </div>

        {/* 6.5 Location Map */}
        <div className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="text-base font-bold text-[#002b4d]">
                  {copy.mapTitle}
                </h3>
                <p className="text-xs text-slate-500">{settings.address}</p>
              </div>
              {settings.mapDirectionsUrl && (
                <a
                  href={settings.mapDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-4 py-2 text-xs font-bold text-[#005582] hover:bg-sky-100"
                >
                  {copy.mapButtonLabel}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
            <iframe
              title="CeyGo Travels Galle Location Map"
              src={settings.mapEmbedUrl}
              className="h-[360px] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
