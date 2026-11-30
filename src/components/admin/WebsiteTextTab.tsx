"use client";

import { useState, useMemo } from "react";
import { Save, Search, Type } from "lucide-react";
import type { SiteSettings, WebsitePageCopy } from "@/types/cms";

type SectionKey = keyof WebsitePageCopy;

interface FieldSpec {
  key: string;
  label: string;
  multiline?: boolean;
  rows?: number;
}

const SECTION_META: Array<{
  key: SectionKey;
  title: string;
  description: string;
  fields: FieldSpec[];
}> = [
  {
    key: "home",
    title: "Home Page",
    description:
      "Every section badge, heading, subtitle, banner copy, and CTA label on the homepage.",
    fields: [
      { key: "whyBadge", label: "Why Choose Us — Badge" },
      { key: "whyTitle", label: "Why Choose Us — Heading" },
      { key: "whySubtitle", label: "Why Choose Us — Subtitle", multiline: true, rows: 2 },
      { key: "featuredBadge", label: "Featured Tours — Badge" },
      { key: "featuredTitle", label: "Featured Tours — Heading" },
      { key: "featuredSubtitle", label: "Featured Tours — Subtitle", multiline: true, rows: 2 },
      { key: "featuredViewAllCta", label: "Featured Tours — View All Button" },
      { key: "tailorBannerBadge", label: "Tailor-Made Promo — Badge" },
      { key: "tailorBannerTitle", label: "Tailor-Made Promo — Heading" },
      { key: "tailorBannerSubtitle", label: "Tailor-Made Promo — Description", multiline: true, rows: 3 },
      { key: "tailorBannerPrimaryCta", label: "Tailor-Made Promo — Primary Button" },
      { key: "tailorBannerWhatsappCta", label: "Tailor-Made Promo — WhatsApp Button" },
      { key: "testimonialsBadge", label: "Testimonials — Badge" },
      { key: "testimonialsTitle", label: "Testimonials — Heading" },
      { key: "galleryBadge", label: "Gallery — Badge" },
      { key: "galleryTitle", label: "Gallery — Heading" },
      { key: "gallerySubtitle", label: "Gallery — Subtitle", multiline: true, rows: 2 },
      { key: "faqBadge", label: "FAQ Section — Badge" },
      { key: "faqTitle", label: "FAQ Section — Heading" },
      { key: "inquiryBadge", label: "Quick Inquiry — Badge" },
      { key: "inquiryTitle", label: "Quick Inquiry — Heading" },
      { key: "inquirySubtitle", label: "Quick Inquiry — Description", multiline: true, rows: 3 },
      { key: "inquiryFormTitle", label: "Quick Inquiry — Form Title" },
      { key: "inquirySubmitLabel", label: "Quick Inquiry — Submit Button" },
    ],
  },
  {
    key: "tours",
    title: "Our Tours Page",
    description: "Header banner, 3 benefit cards, and bottom custom tour CTA on /tours.",
    fields: [
      { key: "heroTitle", label: "Page Hero — Title" },
      { key: "heroSubtitle", label: "Page Hero — Subtitle", multiline: true, rows: 2 },
      { key: "benefit1Title", label: "Benefit Card 1 — Title" },
      { key: "benefit1Desc", label: "Benefit Card 1 — Description", multiline: true, rows: 2 },
      { key: "benefit2Title", label: "Benefit Card 2 — Title" },
      { key: "benefit2Desc", label: "Benefit Card 2 — Description", multiline: true, rows: 2 },
      { key: "benefit3Title", label: "Benefit Card 3 — Title" },
      { key: "benefit3Desc", label: "Benefit Card 3 — Description", multiline: true, rows: 2 },
      { key: "ctaTitle", label: "Bottom Banner — Heading" },
      { key: "ctaSubtitle", label: "Bottom Banner — Subtitle", multiline: true, rows: 2 },
      { key: "ctaButtonLabel", label: "Bottom Banner — Button Label" },
    ],
  },
  {
    key: "about",
    title: "About Us Page",
    description: "All section headings, credentials labels, and bottom CTA on /about.",
    fields: [
      { key: "heroTitle", label: "Page Hero — Title" },
      { key: "heroSubtitle", label: "Page Hero — Subtitle", multiline: true, rows: 2 },
      { key: "visionTitle", label: "Vision Card — Heading" },
      { key: "missionTitle", label: "Mission Card — Heading" },
      { key: "whyTitle", label: "Why Trust Us — Heading" },
      { key: "credentialsBadge", label: "Credentials — Badge" },
      { key: "credentialsTitle", label: "Credentials — Heading" },
      { key: "faqTitle", label: "About FAQ — Heading" },
      { key: "ctaTitle", label: "Bottom Contact Card — Heading" },
      { key: "ctaSubtitle", label: "Bottom Contact Card — Subtitle", multiline: true, rows: 2 },
      { key: "ctaPrimaryLabel", label: "Bottom Contact Card — Primary Button" },
      { key: "ctaSecondaryLabel", label: "Bottom Contact Card — Secondary Button" },
    ],
  },
  {
    key: "tailorMade",
    title: "Tailor Made Page",
    description: "Page hero badge, title, and introduction on /tailor-made.",
    fields: [
      { key: "heroBadge", label: "Hero Badge" },
      { key: "heroTitle", label: "Hero Headline" },
      { key: "heroSubtitle", label: "Hero Subtitle", multiline: true, rows: 3 },
    ],
  },
  {
    key: "outbound",
    title: "Outbound Tours Page",
    description: "Hero text and bottom 3 highlight cards on /outbound-tours.",
    fields: [
      { key: "heroBadge", label: "Hero Badge" },
      { key: "heroTitle", label: "Hero Headline" },
      { key: "heroSubtitle", label: "Hero Subtitle", multiline: true, rows: 3 },
      { key: "card1Title", label: "Highlight Card 1 — Title" },
      { key: "card1Desc", label: "Highlight Card 1 — Description", multiline: true, rows: 2 },
      { key: "card2Title", label: "Highlight Card 2 — Title" },
      { key: "card2Desc", label: "Highlight Card 2 — Description", multiline: true, rows: 2 },
      { key: "card3Title", label: "Highlight Card 3 — Title" },
      { key: "card3Desc", label: "Highlight Card 3 — Description", multiline: true, rows: 2 },
    ],
  },
  {
    key: "contact",
    title: "Contact Us Page",
    description: "Hero, contact cards, form headers, and map section on /contact.",
    fields: [
      { key: "heroTitle", label: "Page Hero — Title" },
      { key: "heroSubtitle", label: "Page Hero — Subtitle", multiline: true, rows: 2 },
      { key: "channelsTitle", label: "Contact Channels Card — Title" },
      { key: "whatsappCtaLabel", label: "WhatsApp Button Label" },
      { key: "hoursTitle", label: "Working Hours Card — Title" },
      { key: "formTitle", label: "Contact Form — Heading" },
      { key: "formSubtitle", label: "Contact Form — Subtitle", multiline: true, rows: 2 },
      { key: "formSubmitLabel", label: "Contact Form — Submit Button" },
      { key: "mapTitle", label: "Location Map — Heading" },
      { key: "mapButtonLabel", label: "Location Map — Directions Button" },
    ],
  },
  {
    key: "global",
    title: "Footer, Cookie & Global",
    description: "Shared text across Footer columns, Floating WhatsApp button, Cookie Banner & Maintenance screen.",
    fields: [
      { key: "footerExploreHeading", label: "Footer Column 2 Heading" },
      { key: "footerContactHeading", label: "Footer Column 3 Heading" },
      { key: "footerHoursHeading", label: "Footer Column 4 Heading" },
      { key: "footerWhatsappLabel", label: "Footer WhatsApp Button" },
      { key: "footerCopyrightSuffix", label: "Footer Copyright Suffix" },
      { key: "floatingWhatsappLabel", label: "Floating WhatsApp Button Text" },
      { key: "cookieMessage", label: "Cookie Banner Message", multiline: true, rows: 2 },
      { key: "cookieEssentialLabel", label: "Cookie Banner — Essential Button" },
      { key: "cookieAcceptLabel", label: "Cookie Banner — Accept Button" },
      { key: "maintenanceTitle", label: "Maintenance Screen — Headline" },
      { key: "maintenanceMessage", label: "Maintenance Screen — Message", multiline: true, rows: 2 },
    ],
  },
  {
    key: "legal",
    title: "Legal Policies",
    description: "Edit full text of Privacy Policy, Terms & Conditions, and Cookie Policy (separate sections with blank lines).",
    fields: [
      { key: "privacyTitle", label: "Privacy Policy — Title" },
      { key: "privacyBody", label: "Privacy Policy — Content", multiline: true, rows: 8 },
      { key: "termsTitle", label: "Terms & Conditions — Title" },
      { key: "termsBody", label: "Terms & Conditions — Content", multiline: true, rows: 8 },
      { key: "cookiePolicyTitle", label: "Cookie Policy — Title" },
      { key: "cookiePolicyBody", label: "Cookie Policy — Content", multiline: true, rows: 6 },
    ],
  },
];

export function WebsiteTextTab({
  settings,
  onRefresh,
  notify,
}: {
  settings: SiteSettings;
  onRefresh: () => Promise<void>;
  notify: (type: "success" | "error", text: string) => void;
}) {
  const [heroFields, setHeroFields] = useState({
    brandName: settings.brandName,
    tagline: settings.tagline,
    heroHeadline: settings.heroHeadline,
    heroSubheadline: settings.heroSubheadline,
    heroPrimaryCta: settings.heroPrimaryCta,
    heroSecondaryCta: settings.heroSecondaryCta,
    aboutHeading: settings.aboutHeading,
    aboutDescription: settings.aboutDescription,
    vision: settings.vision,
    mission: settings.mission,
    footerDescription: settings.footerDescription,
  });

  const [copy, setCopy] = useState<WebsitePageCopy>(settings.pageCopy);
  const [activeSection, setActiveSection] = useState<SectionKey>("home");
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);

  const updateCopyField = (section: SectionKey, fieldKey: string, value: string) => {
    setCopy((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [fieldKey]: value,
      },
    }));
  };

  const currentMeta =
    SECTION_META.find((s) => s.key === activeSection) ?? SECTION_META[0];

  const matchingSearchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return null;
    const matches: Array<{
      sectionKey: SectionKey;
      sectionTitle: string;
      field: FieldSpec;
      value: string;
    }> = [];

    for (const sec of SECTION_META) {
      const sectionData = copy[sec.key] as Record<string, string>;
      for (const field of sec.fields) {
        const val = sectionData[field.key] ?? "";
        if (
          field.label.toLowerCase().includes(q) ||
          val.toLowerCase().includes(q) ||
          sec.title.toLowerCase().includes(q)
        ) {
          matches.push({
            sectionKey: sec.key,
            sectionTitle: sec.title,
            field,
            value: val,
          });
        }
      }
    }
    return matches;
  }, [search, copy]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...heroFields,
          pageCopy: copy,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Failed to save website text.");
      } else {
        notify("success", "All website text updated & live pages refreshed!");
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Top Toolbar: Search Every Text Field + Quick Save */}
      <div className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search any text across the entire website (e.g. Discover, WhatsApp, Vision, Privacy)..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#00a8f3] focus:bg-white"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#003b66] px-7 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#005791] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save All Website Text"}
        </button>
      </div>

      {/* Core Hero, About & Footer Copy Quick Card (when not searching) */}
      {!matchingSearchResults && activeSection === "home" && (
        <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#002b4d]">
            <Type className="h-4 w-4 text-[#00a8f3]" />
            Main Hero & Brand Copy
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                Brand Name
              </label>
              <input
                value={heroFields.brandName}
                onChange={(e) =>
                  setHeroFields({ ...heroFields, brandName: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                Loading Screen Tagline
              </label>
              <input
                value={heroFields.tagline}
                onChange={(e) =>
                  setHeroFields({ ...heroFields, tagline: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                Hero Main Headline
              </label>
              <input
                value={heroFields.heroHeadline}
                onChange={(e) =>
                  setHeroFields({ ...heroFields, heroHeadline: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                Hero Subheadline
              </label>
              <input
                value={heroFields.heroSubheadline}
                onChange={(e) =>
                  setHeroFields({
                    ...heroFields,
                    heroSubheadline: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                Hero Primary Button Label
              </label>
              <input
                value={heroFields.heroPrimaryCta}
                onChange={(e) =>
                  setHeroFields({
                    ...heroFields,
                    heroPrimaryCta: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                Hero Secondary Button Label
              </label>
              <input
                value={heroFields.heroSecondaryCta}
                onChange={(e) =>
                  setHeroFields({
                    ...heroFields,
                    heroSecondaryCta: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* About Story / Vision / Mission Quick Card when About tab active */}
      {!matchingSearchResults && activeSection === "about" && (
        <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm">
          <h2 className="text-base font-extrabold text-[#002b4d]">
            Company Story, Vision & Mission
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-600">
                About Introduction Heading
              </label>
              <input
                value={heroFields.aboutHeading}
                onChange={(e) =>
                  setHeroFields({ ...heroFields, aboutHeading: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-600">
                Company Overview Paragraph
              </label>
              <textarea
                rows={3}
                value={heroFields.aboutDescription}
                onChange={(e) =>
                  setHeroFields({
                    ...heroFields,
                    aboutDescription: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                Vision Statement
              </label>
              <textarea
                rows={3}
                value={heroFields.vision}
                onChange={(e) =>
                  setHeroFields({ ...heroFields, vision: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                Mission Statement
              </label>
              <textarea
                rows={3}
                value={heroFields.mission}
                onChange={(e) =>
                  setHeroFields({ ...heroFields, mission: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* Footer Description Quick Card when Global tab active */}
      {!matchingSearchResults && activeSection === "global" && (
        <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm">
          <label className="mb-1 block text-xs font-bold text-slate-600">
            Footer Organization Description
          </label>
          <textarea
            rows={2}
            value={heroFields.footerDescription}
            onChange={(e) =>
              setHeroFields({
                ...heroFields,
                footerDescription: e.target.value,
              })
            }
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
        </div>
      )}

      {/* Search Results Mode OR Page Tabs Mode */}
      {matchingSearchResults ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-extrabold text-[#002b4d]">
            Matching Website Text Fields ({matchingSearchResults.length})
          </h2>
          {matchingSearchResults.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No text fields matched &ldquo;{search}&rdquo;.
            </p>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {matchingSearchResults.map((match) => (
                <div
                  key={`${match.sectionKey}.${match.field.key}`}
                  className={match.field.multiline ? "md:col-span-2" : ""}
                >
                  <label className="mb-1 flex items-center justify-between text-xs font-bold text-slate-600">
                    <span>{match.field.label}</span>
                    <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] text-[#0076b3]">
                      {match.sectionTitle}
                    </span>
                  </label>
                  {match.field.multiline ? (
                    <textarea
                      rows={match.field.rows || 3}
                      value={match.value}
                      onChange={(e) =>
                        updateCopyField(
                          match.sectionKey,
                          match.field.key,
                          e.target.value
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#00a8f3]"
                    />
                  ) : (
                    <input
                      value={match.value}
                      onChange={(e) =>
                        updateCopyField(
                          match.sectionKey,
                          match.field.key,
                          e.target.value
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#00a8f3]"
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Page Selector Pills */}
          <div className="flex flex-wrap gap-2 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
            {SECTION_META.map((sec) => (
              <button
                key={sec.key}
                type="button"
                onClick={() => setActiveSection(sec.key)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  activeSection === sec.key
                    ? "bg-[#003b66] text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-sky-50 hover:text-[#006c96]"
                }`}
              >
                {sec.title}
              </button>
            ))}
          </div>

          {/* Active Page Fields */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-extrabold text-[#002b4d]">
              {currentMeta.title} — Editable Website Text
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {currentMeta.description}
            </p>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {currentMeta.fields.map((field) => {
                const sectionData = copy[currentMeta.key] as Record<
                  string,
                  string
                >;
                const value = sectionData[field.key] ?? "";
                return (
                  <div
                    key={field.key}
                    className={field.multiline ? "md:col-span-2" : ""}
                  >
                    <label className="mb-1 block text-xs font-bold text-slate-600">
                      {field.label}
                    </label>
                    {field.multiline ? (
                      <textarea
                        rows={field.rows || 3}
                        value={value}
                        onChange={(e) =>
                          updateCopyField(
                            currentMeta.key,
                            field.key,
                            e.target.value
                          )
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
                      />
                    ) : (
                      <input
                        value={value}
                        onChange={(e) =>
                          updateCopyField(
                            currentMeta.key,
                            field.key,
                            e.target.value
                          )
                        }
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Bottom Save Action */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#003b66] px-8 py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#005791] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving Changes..." : "Publish All Website Text"}
        </button>
      </div>
    </form>
  );
}
