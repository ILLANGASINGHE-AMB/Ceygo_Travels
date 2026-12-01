import Link from "next/link";
import { MapPin, Phone, Mail, ArrowUpRight, Globe } from "lucide-react";
import type { SiteSettings } from "@/types/cms";
import { DevelopedByCredit } from "@/components/DevelopedByCredit";
import { Reveal } from "@/components/Reveal";

function FooterSocialIcon({ platform }: { platform: string }) {
  const key = platform.trim().toLowerCase();

  if (key.includes("facebook")) {
    return (
      <svg
        className="h-[19px] w-[19px]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    );
  }

  if (key.includes("instagram")) {
    return (
      <svg
        className="h-[19px] w-[19px]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    );
  }

  if (key.includes("tripadvisor")) {
    return (
      <svg
        className="h-[20px] w-[20px]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="6.5" cy="13.5" r="4" />
        <circle cx="17.5" cy="13.5" r="4" />
        <circle cx="6.5" cy="13.5" r="1.25" fill="currentColor" />
        <circle cx="17.5" cy="13.5" r="1.25" fill="currentColor" />
        <path d="M10.5 13.5L12 16l1.5-2.5" />
        <path d="M3.5 9.5C6 7 9 6.5 12 6.5s6 .5 8.5 3" />
        <path d="M2 10l2-.5" />
        <path d="M22 10l-2-.5" />
      </svg>
    );
  }

  return <Globe className="h-[19px] w-[19px]" aria-hidden="true" />;
}

function WhatsAppIcon() {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      className="h-[19px] w-[19px]"
      aria-hidden="true"
    >
      <path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.26.59 4.46 1.71 6.4L3.1 28.8l6.58-1.72a12.74 12.74 0 0 0 6.32 1.67h.01c7.06 0 12.8-5.74 12.8-12.8 0-3.42-1.33-6.64-3.75-9.05A12.72 12.72 0 0 0 16.004 3.2Zm0 23.38h-.01a10.6 10.6 0 0 1-5.41-1.48l-.39-.23-3.9 1.02 1.04-3.8-.25-.4a10.56 10.56 0 0 1-1.63-5.69c0-5.84 4.75-10.59 10.6-10.59 2.83 0 5.49 1.1 7.49 3.1a10.52 10.52 0 0 1 3.1 7.49c0 5.84-4.76 10.58-10.64 10.58Zm5.81-7.92c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.72.16-.21.32-.82 1.03-1.01 1.24-.18.21-.37.24-.69.08-.32-.16-1.34-.49-2.55-1.57-.94-.84-1.58-1.88-1.77-2.2-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.68.77.24 1.46.21 2.01.13.61-.09 1.88-.77 2.15-1.51.27-.74.27-1.38.19-1.51-.08-.13-.29-.21-.61-.37Z" />
    </svg>
  );
}

const EXPLORE_LINKS = [
  { label: "Home", href: "/" },
  { label: "Our Tours", href: "/tours" },
  { label: "About Us", href: "/about" },
  { label: "Tailor Made Tours", href: "/tailor-made" },
  { label: "Outbound Tours", href: "/outbound-tours" },
  { label: "Contact", href: "/contact" },
] as const;

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  const copy = settings.pageCopy.global;
  const phoneHref = `tel:${settings.phone.replace(/[^+\d]/g, "")}`;
  const fallbackWaHref = `https://wa.me/${settings.whatsapp.replace(/[^\d]/g, "")}`;

  const logoSrc =
    !settings.logoUrl || settings.logoUrl === "/images/logo-tp.png"
      ? "/images/logo-tp-light.png"
      : settings.logoUrl;

  const configuredSocials = (settings.socialLinks || []).filter((s) =>
    Boolean(s.url)
  );
  const standardSocials = configuredSocials.filter(
    (s) => !s.platform.trim().toLowerCase().includes("whatsapp")
  );
  const whatsappUrl =
    configuredSocials.find((s) =>
      s.platform.trim().toLowerCase().includes("whatsapp")
    )?.url || fallbackWaHref;

  return (
    <footer className="bg-[#073A48] text-[#F7F6F2]">
      <div className="mx-auto max-w-[1280px] px-6 pt-11 sm:px-8 sm:pt-12">
        {/* ================================================================
            1. COMPACT CLOSING CTA
        ================================================================ */}
        <Reveal
          variant="fade-up-sm"
          duration={620}
          className="flex flex-col items-start justify-between gap-5 border-b border-[#F7F6F2]/15 pb-6 md:flex-row md:items-center"
        >
          <div>
            <h2 className="text-[clamp(24px,2.5vw,36px)] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#F7F6F2]">
              Let&apos;s plan your next adventure.
            </h2>
            <p className="mt-1.5 text-[14.5px] leading-[1.6] text-[#F7F6F2]/80">
              Your journey starts with a conversation.
            </p>
          </div>

          <Link
            href="/contact"
            className="group inline-flex h-[46px] shrink-0 items-center gap-2 rounded-[6px] bg-[#F7F6F2] px-6 text-[14.5px] font-semibold text-[#073A48] transition-all duration-200 hover:bg-white active:scale-[0.98]"
          >
            <span>Get in Touch</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </Reveal>

        {/* ================================================================
            2. FOUR BALANCED COLUMNS (Single Horizontal Row on Desktop)
        ================================================================ */}
        <div className="grid grid-cols-1 gap-x-8 gap-y-8 py-8 sm:grid-cols-2 lg:grid-cols-[1.1fr_1.15fr_1.2fr_1fr] lg:gap-x-10">
          {/* Column 1 — Brand & Social Media */}
          <Reveal variant="fade-up-sm" delay={60} duration={620}>
            <Link
              href="/"
              className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F6F2]/70"
              aria-label={`${settings.brandName} Home`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoSrc}
                alt={settings.brandName}
                className="h-auto w-[138px] object-contain"
              />
            </Link>

            <p className="mt-3.5 text-[14px] leading-[1.6] text-[#F7F6F2]/80">
              Crafting journeys. Creating memories.
            </p>

            <div className="mt-4 flex items-center gap-3.5">
              {standardSocials.map((social) => (
                <a
                  key={social.platform}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.platform}
                  title={social.platform}
                  className="inline-flex h-8 w-8 items-center justify-center text-[#F7F6F2]/85 transition-all duration-200 hover:scale-110 hover:text-[#F7F6F2]"
                >
                  <FooterSocialIcon platform={social.platform} />
                </a>
              ))}

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                title="Chat on WhatsApp"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-white transition-transform duration-200 hover:scale-105"
              >
                <WhatsAppIcon />
              </a>
            </div>
          </Reveal>

          {/* Column 2 — Explore (Compact 2-Column Links) */}
          <Reveal variant="fade-up-sm" delay={140} duration={620}>
            <h3 className="text-[17px] font-bold leading-snug tracking-[-0.01em] text-[#F7F6F2]">
              Explore
            </h3>
            <ul className="mt-[18px] grid grid-cols-1 gap-x-5 gap-y-2.5 text-[14px] min-[380px]:grid-cols-2">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group relative inline-block font-normal leading-[1.6] text-[#F7F6F2]/80 transition-colors duration-200 hover:text-[#F7F6F2]"
                  >
                    <span>{item.label}</span>
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#F7F6F2] transition-transform duration-300 ease-out group-hover:scale-x-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>

          {/* Column 3 — Contact */}
          <Reveal variant="fade-up-sm" delay={220} duration={620}>
            <h3 className="text-[17px] font-bold leading-snug tracking-[-0.01em] text-[#F7F6F2]">
              Contact
            </h3>
            <ul className="mt-[18px] space-y-2.5 text-[14px] leading-[1.6]">
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-1 h-4 w-4 shrink-0 text-[#4CC3CE]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="text-[#F7F6F2]/80">{settings.address}</span>
              </li>

              <li className="flex items-center gap-2.5">
                <Phone
                  className="h-4 w-4 shrink-0 text-[#4CC3CE]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <a
                  href={phoneHref}
                  className="group relative inline-block text-[#F7F6F2]/85 transition-colors duration-200 hover:text-[#F7F6F2]"
                >
                  <span>{settings.phone}</span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#F7F6F2] transition-transform duration-300 ease-out group-hover:scale-x-100"
                  />
                </a>
              </li>

              <li className="flex items-center gap-2.5">
                <Mail
                  className="h-4 w-4 shrink-0 text-[#4CC3CE]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${settings.email}`}
                  className="group relative inline-block break-all text-[#F7F6F2]/80 transition-colors duration-200 hover:text-[#F7F6F2]"
                >
                  <span>{settings.email}</span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#F7F6F2] transition-transform duration-300 ease-out group-hover:scale-x-100"
                  />
                </a>
              </li>
            </ul>
          </Reveal>

          {/* Column 4 — Opening Hours */}
          <Reveal variant="fade-up-sm" delay={300} duration={620}>
            <h3 className="text-[17px] font-bold leading-snug tracking-[-0.01em] text-[#F7F6F2]">
              Opening Hours
            </h3>
            <div className="mt-[18px] space-y-1.5 text-[14px] leading-[1.6]">
              <p className="text-[#F7F6F2]/85">Mon – Sat · 8 AM – 9 PM</p>
              <p className="text-[#F7F6F2]/85">Sunday · Closed</p>
              <p className="text-[#F7F6F2]/75">Sri Lanka time</p>
              <p className="flex items-center gap-2 pt-1 font-medium text-[#F7F6F2]">
                <span
                  aria-hidden="true"
                  className="inline-block h-2 w-2 shrink-0 rounded-full bg-[#25D366]"
                />
                <span>24/7 on-tour support</span>
              </p>
            </div>
          </Reveal>
        </div>

        {/* ================================================================
            3. COMPACT COPYRIGHT AND LEGAL BAR
        ================================================================ */}
        <Reveal
          variant="fade-in"
          delay={180}
          duration={600}
          className="flex flex-col items-center justify-between gap-3 border-t border-[#F7F6F2]/15 py-[18px] text-[12.5px] text-[#F7F6F2]/75 md:grid md:grid-cols-3"
        >
          <p className="text-center md:justify-self-start md:text-left">
            © {year} {settings.brandName}. {copy.footerCopyrightSuffix}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-5 md:justify-self-center">
            <Link
              href="/terms-and-conditions"
              className="transition-colors duration-200 hover:text-[#F7F6F2]"
            >
              Terms & Conditions
            </Link>
            <Link
              href="/privacy-policy"
              className="transition-colors duration-200 hover:text-[#F7F6F2]"
            >
              Privacy Policy
            </Link>
          </div>

          <div className="md:justify-self-end">
            <DevelopedByCredit editorial />
          </div>
        </Reveal>
      </div>
    </footer>
  );
}
