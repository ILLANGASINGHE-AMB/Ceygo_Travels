"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { SiteSettings } from "@/types/cms";

function normalizePath(path: string): string {
  if (!path || path === "/") return "/";
  return path.replace(/\/+$/, "") || "/";
}

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const navItems = useMemo(
    () => (settings.customNavItems || []).filter((item) => item.enabled),
    [settings.customNavItems]
  );

  const contactItem = useMemo(
    () =>
      navItems.find((item) => normalizePath(item.href) === "/contact") || {
        label: "Contact",
        href: "/contact",
        enabled: true,
      },
    [navItems]
  );

  const centerNavItems = useMemo(
    () => navItems.filter((item) => normalizePath(item.href) !== "/contact"),
    [navItems]
  );

  const headerLogoSrc =
    !settings.logoUrl || settings.logoUrl === "/images/logo-tp.png"
      ? "/images/logo-tp-light.png"
      : settings.logoUrl;

  // Guarantee at most one active nav item using exact match for "/" and longest prefix match for nested routes
  const activeHref = useMemo(() => {
    const current = normalizePath(pathname || "/");
    let matchedHref: string | null = null;
    let bestLength = -1;

    for (const item of navItems) {
      const target = normalizePath(item.href);
      if (target === "/") {
        if (current === "/" && 1 > bestLength) {
          matchedHref = item.href;
          bestLength = 1;
        }
      } else if (current === target || current.startsWith(`${target}/`)) {
        if (target.length > bestLength) {
          matchedHref = item.href;
          bestLength = target.length;
        }
      }
    }

    return matchedHref;
  }, [pathname, navItems]);

  const isContactActive = activeHref === contactItem.href;

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    setMobileOpen(false);
    if (
      normalizePath(pathname || "/") === "/" &&
      normalizePath(href) === "/"
    ) {
      e.preventDefault();
      window.dispatchEvent(new CustomEvent("ceygo:return-home"));
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {settings.announcementEnabled && settings.announcementText && (
        <div className="bg-[#043D4D] px-4 py-2 text-center text-xs font-medium text-white/90 sm:text-sm">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#16B9D4]" />
            <span>{settings.announcementText}</span>
            {settings.announcementLink && (
              <Link
                href={settings.announcementLink}
                className="ml-1 font-semibold text-[#16B9D4] underline underline-offset-2 hover:text-white"
              >
                Plan Now →
              </Link>
            )}
          </div>
        </div>
      )}

      <div
        className={`w-full transition-all duration-300 ease-out ${
          scrolled || mobileOpen
            ? "border-b border-white/10 bg-[#043D4D]/92 shadow-[0_8px_28px_rgba(4,61,77,0.24)] backdrop-blur-lg"
            : "border-b border-white/10 bg-white/[0.04] backdrop-blur-[8px]"
        }`}
      >
        <nav
          aria-label="Primary Navigation"
          className="mx-auto flex h-[60px] max-w-7xl items-center justify-between px-4 sm:h-[62px] sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-8"
        >
          {/* LEFT: Original CeyGo Travels Logo */}
          <Link
            href="/"
            onClick={(e) => handleNavClick(e, "/")}
            className="flex shrink-0 items-center justify-self-start focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            aria-label={`${settings.brandName} Home`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={headerLogoSrc}
              alt={settings.brandName}
              className="h-8 w-auto object-contain drop-shadow-[0_1px_6px_rgba(4,61,77,0.3)] transition-opacity duration-200 hover:opacity-90 sm:h-9"
            />
          </Link>

          {/* CENTER: Visually Centered Main Navigation Links */}
          <div className="hidden items-center justify-center gap-6 lg:flex xl:gap-8">
            {centerNavItems.map((item) => {
              const active = activeHref === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  aria-current={active ? "page" : undefined}
                  className={`relative whitespace-nowrap py-1.5 text-[14px] font-medium tracking-[0.01em] drop-shadow-[0_1px_4px_rgba(4,61,77,0.35)] transition-colors duration-200 ${
                    active ? "text-white" : "text-white/85 hover:text-white"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[1.5px] rounded-full bg-white"
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* RIGHT: Separated Contact Glass Button (Desktop) + Mobile Hamburger */}
          <div className="flex items-center justify-end justify-self-end">
            <Link
              href={contactItem.href}
              aria-current={isContactActive ? "page" : undefined}
              className={`group hidden items-center gap-1.5 rounded-[7px] border px-[18px] py-[9px] text-[14px] font-medium text-white backdrop-blur-sm transition-all duration-200 lg:inline-flex ${
                isContactActive
                  ? "border-white/75 bg-white/[0.18]"
                  : "border-white/40 bg-white/[0.08] hover:border-white/70 hover:bg-white/[0.16]"
              }`}
            >
              <span>{contactItem.label}</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-white transition-colors duration-200 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 lg:hidden"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              <span className="relative flex h-4 w-5 flex-col items-center justify-between">
                <span
                  className={`block h-[1.5px] w-5 rounded-full bg-white transition-transform duration-300 ease-out ${
                    mobileOpen ? "translate-y-[7px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`block h-[1.5px] w-5 rounded-full bg-white transition-opacity duration-200 ${
                    mobileOpen ? "opacity-0" : "opacity-100"
                  }`}
                />
                <span
                  className={`block h-[1.5px] w-5 rounded-full bg-white transition-transform duration-300 ease-out ${
                    mobileOpen ? "-translate-y-[7.5px] -rotate-45" : ""
                  }`}
                />
              </span>
            </button>
          </div>
        </nav>

        {/* Responsive Mobile Drawer (includes Contact) */}
        <div
          className={`overflow-hidden transition-all duration-300 ease-out lg:hidden ${
            mobileOpen
              ? "max-h-[420px] border-t border-white/10 opacity-100"
              : "pointer-events-none max-h-0 opacity-0"
          }`}
        >
          <div className="mx-auto max-w-7xl px-4 pb-5 pt-3 sm:px-6">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => {
                const active = activeHref === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={(e) => handleNavClick(e, item.href)}
                    className={`rounded-lg px-3.5 py-2.5 text-[15px] font-medium transition-colors ${
                      active
                        ? "bg-white/12 text-white"
                        : "text-white/80 hover:bg-white/8 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
