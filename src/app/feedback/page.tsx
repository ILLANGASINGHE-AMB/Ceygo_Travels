import Link from "next/link";
import type { Metadata } from "next";
import { ChevronRight, Star } from "lucide-react";
import { getDatabase } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { FeedbackForm } from "@/components/FeedbackForm";
import { Reveal } from "@/components/Reveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Guest Feedback",
  description:
    "Share your travel review and 5-star rating with CeyGo Travels.",
};

export default async function FeedbackPage() {
  const { settings } = await getDatabase();

  return (
    <PublicShell settings={settings}>
      <section className="relative overflow-hidden bg-[#00233e] pb-16 pt-32 text-white sm:pb-20 sm:pt-36">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-bg.png"
          alt="CeyGo Travels Guest Feedback"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#00233e]/80 via-[#003259]/75 to-[#00233e]/95" />

        <div className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center justify-center gap-1.5 text-xs font-semibold text-sky-200"
          >
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-white">Guest Feedback</span>
          </nav>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-4 py-1 text-xs font-bold uppercase tracking-wider text-amber-200 ring-1 ring-amber-300/30">
            <Star className="h-3.5 w-3.5 fill-current" />
            Traveler Stories
          </span>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
            How Was Your Journey With {settings.brandName}?
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-sky-100 sm:text-base">
            We love hearing from our guests! Share your review below and it will be
            featured in our traveler stories section.
          </p>
        </div>
      </section>

      <section className="bg-[#f4f9fc] py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <Reveal className="relative z-30">
            <FeedbackForm />
          </Reveal>
        </div>
      </section>
    </PublicShell>
  );
}
