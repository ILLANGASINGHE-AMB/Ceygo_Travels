"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Phone, Sparkles } from "lucide-react";
import type { SiteSettings } from "@/types/cms";

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItems = (settings.customNavItems || []).filter((item) => item.enabled);
  const phoneHref = `tel:${settings.phone.replace(/[^+\d]/g, "")}`;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {settings.announcementEnabled && settings.announcementText && (
        <div className="bg-[#002b4d] px-4 py-2 text-center text-xs font-medium text-sky-100 sm:text-sm">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-sky-400" />
            <span>{settings.announcementText}</span>
            {settings.announcementLink && (
              <Link
                href={settings.announcementLink}
                className="ml-1 font-semibold text-sky-300 underline underline-offset-2 hover:text-white"
              >
                Plan Now →
              </Link>
            )}
          </div>
        </div>
      )}

      <div
        className={`mx-auto max-w-7xl transition-all duration-300 ease-out ${
          scrolled
            ? "px-3 pt-1.5 sm:px-6 sm:pt-2"
            : "px-3.5 pt-2.5 sm:px-6 sm:pt-4"
        }`}
      >
        <nav
          aria-label="Primary Navigation"
          className={`ceygo-pill-nav mx-auto flex items-center justify-between rounded-full bg-white/95 backdrop-blur-md transition-all duration-300 ease-out ${
            scrolled
              ? "max-w-[94%] px-3 py-1 sm:max-w-full sm:px-6 sm:py-1.5"
              : "max-w-full px-3.5 py-1.5 sm:px-7 sm:py-2.5"
          }`}
        >
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 focus:outline-none"
            aria-label={`${settings.brandName} Home`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={settings.logoUrl || "/images/logo-tp.png"}
              alt={settings.brandName}
              className={`w-auto object-contain transition-all duration-300 ease-out ${
                scrolled ? "h-6 sm:h-9" : "h-7 sm:h-11"
              }`}
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-5 lg:flex xl:gap-7">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative whitespace-nowrap py-1.5 text-sm font-semibold tracking-tight transition-colors xl:text-[15px] ${
                    active
                      ? "text-[#00335a]"
                      : "text-[#0c3b60] hover:text-[#008fd6]"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-[3px] rounded-full bg-[#00a8f3]" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Phone Action + Mobile Toggle */}
          <div className="flex items-center gap-2.5">
            <a
              href={phoneHref}
              className="hidden items-center gap-2 rounded-full bg-[#edf8ff] px-4 py-2 text-xs font-bold text-[#003d6b] ring-1 ring-sky-200 transition hover:bg-[#003e6b] hover:text-white xl:inline-flex"
            >
              <Phone className="h-3.5 w-3.5 text-[#00a8f3]" />
              <span>{settings.phone}</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className={`inline-flex items-center justify-center rounded-full text-[#00335a] transition-all duration-300 hover:bg-sky-50 lg:hidden ${
                scrolled ? "h-7 w-7" : "h-8 w-8"
              }`}
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <X className={scrolled ? "h-4 w-4" : "h-4.5 w-4.5"} />
              ) : (
                <Menu className={scrolled ? "h-4 w-4" : "h-4.5 w-4.5"} />
              )}
            </button>
          </div>
        </nav>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="mt-2.5 overflow-hidden rounded-3xl bg-white/98 p-4 shadow-2xl ring-1 ring-slate-200/80 backdrop-blur-lg lg:hidden">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-2xl px-4 py-3 text-base font-semibold transition ${
                      active
                        ? "bg-sky-50 text-[#006c96]"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
            <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-4">
              <a
                href={phoneHref}
                className="flex items-center justify-center gap-2 rounded-2xl bg-[#00335a] px-4 py-3 text-sm font-semibold text-white"
              >
                <Phone className="h-4 w-4 text-sky-300" />
                Call {settings.phone}
              </a>
              <Link
                href="/tailor-made"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center rounded-2xl bg-sky-50 px-4 py-3 text-sm font-semibold text-[#005582]"
              >
                Craft Your Tailor-Made Tour
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
