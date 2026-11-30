import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  ArrowUpRight,
} from "lucide-react";
import type { SiteSettings } from "@/types/cms";
import { DevelopedByCredit } from "@/components/DevelopedByCredit";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  const copy = settings.pageCopy.global;
  const phoneHref = `tel:${settings.phone.replace(/[^+\d]/g, "")}`;
  const waHref = `https://wa.me/${settings.whatsapp.replace(/[^\d]/g, "")}`;

  return (
    <footer className="relative bg-[#00233e] text-slate-200">
      {/* Decorative Ocean Crest Top Accent */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#005082] via-[#00a8f3] to-[#006c96]" />

      <div className="mx-auto max-w-7xl px-4 pb-12 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Organization Info */}
          <div className="space-y-5">
            <Link href="/" className="inline-flex items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  !settings.logoUrl || settings.logoUrl === "/images/logo-tp.png"
                    ? "/images/logo-tp-light.png"
                    : settings.logoUrl
                }
                alt={settings.brandName}
                className="h-12 w-auto object-contain"
              />
            </Link>
            <p className="text-sm leading-relaxed text-slate-300">
              {settings.footerDescription}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {settings.socialLinks.map((social) => (
                <a
                  key={social.platform}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-sky-400/25 bg-white/5 px-3 py-1.5 text-xs font-medium text-sky-100 transition hover:border-sky-400 hover:bg-sky-500/20"
                >
                  {social.platform}
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-sky-300">
              {copy.footerExploreHeading}
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <Link href="/" className="text-slate-300 transition hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/tours" className="text-slate-300 transition hover:text-white">
                  Our Tours
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-slate-300 transition hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/tailor-made"
                  className="text-slate-300 transition hover:text-white"
                >
                  Tailor Made Tours
                </Link>
              </li>
              <li>
                <Link
                  href="/outbound-tours"
                  className="text-slate-300 transition hover:text-white"
                >
                  Outbound Tours
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-slate-300 transition hover:text-white">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact Info */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-sky-300">
              {copy.footerContactHeading}
            </h3>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                <span className="text-slate-300">{settings.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-sky-400" />
                <a
                  href={phoneHref}
                  className="font-medium text-white hover:text-sky-300"
                >
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-sky-400" />
                <a
                  href={`mailto:${settings.email}`}
                  className="text-slate-300 hover:text-sky-300"
                >
                  {settings.email}
                </a>
              </li>
              <li className="pt-1">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30 transition hover:bg-emerald-500/25"
                >
                  <MessageCircle className="h-4 w-4" />
                  {copy.footerWhatsappLabel}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Working Hours & Legal */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-sky-300">
              {copy.footerHoursHeading}
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              {settings.workingHours.map((item) => (
                <li
                  key={item.days}
                  className="flex items-start gap-2.5 rounded-xl bg-white/5 px-3.5 py-2.5"
                >
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                  <div>
                    <p className="font-semibold text-white">{item.days}</p>
                    <p className="text-xs text-slate-300">{item.hours}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-400">
              <Link href="/terms-and-conditions" className="hover:text-sky-300">
                Terms & Conditions
              </Link>
              <Link href="/privacy-policy" className="hover:text-sky-300">
                Privacy Policy
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Attribution Bar — Centered */}
        <div className="mt-14 flex flex-col items-center justify-center gap-2 border-t border-white/10 pt-8 text-center">
          <p className="text-xs text-slate-400">
            © {year} {settings.brandName}. {copy.footerCopyrightSuffix}
          </p>
          <DevelopedByCredit dark />
        </div>
      </div>
    </footer>
  );
}
