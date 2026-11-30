"use client";

import { useState } from "react";
import { Save, Upload, Plus, Trash2, AlertTriangle } from "lucide-react";
import type { SiteSettings } from "@/types/cms";
import type { AdminSession } from "@/lib/auth";

export function SettingsTab({
  settings,
  session,
  onRefresh,
  notify,
}: {
  settings: SiteSettings;
  session: AdminSession;
  onRefresh: () => Promise<void>;
  notify: (type: "success" | "error", text: string) => void;
}) {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);

  const uploadBrandAsset = async (
    file: File,
    field: "logoUrl" | "heroImageUrl" | "heroVideoUrl"
  ) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const json = await res.json();
    if (res.ok) {
      setForm((prev) => ({ ...prev, [field]: json.url }));
      notify("success", "Asset uploaded — click Save Settings to publish.");
    } else {
      notify("error", json.error || "Upload failed");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) notify("error", json.error || "Failed to save settings.");
      else {
        notify("success", "Site settings saved & live pages revalidated!");
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const resetDefaults = async () => {
    if (
      !confirm(
        "Reset all website copy, tours, and settings back to CeyGo Travels defaults? Your admin accounts will remain safe."
      )
    ) {
      return;
    }
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset_defaults" }),
    });
    const json = await res.json();
    if (res.ok) {
      notify("success", json.message);
      await onRefresh();
    } else {
      notify("error", json.error || "Reset failed.");
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* 1. Branding & Hero */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-extrabold text-[#002b4d]">
          Branding, Logo & Hero Section
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              Brand Name
            </label>
            <input
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              Hero Headline
            </label>
            <input
              value={form.heroHeadline}
              onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-bold text-slate-600">
              Hero Subheadline
            </label>
            <input
              value={form.heroSubheadline}
              onChange={(e) =>
                setForm({ ...form, heroSubheadline: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              Logo File
            </label>
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.logoUrl}
                alt="Logo"
                className="h-10 w-auto rounded-lg border border-slate-200 bg-slate-50 p-1"
              />
              <input
                value={form.logoUrl}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-sky-50 px-3 py-2 text-xs font-bold text-[#005582]">
                <Upload className="h-3.5 w-3.5" />
                Upload
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadBrandAsset(f, "logoUrl");
                  }}
                />
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              Hero Fallback Still Image
            </label>
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.heroImageUrl}
                alt="Hero"
                className="h-10 w-16 rounded-lg object-cover"
              />
              <input
                value={form.heroImageUrl}
                onChange={(e) =>
                  setForm({ ...form, heroImageUrl: e.target.value })
                }
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-sky-50 px-3 py-2 text-xs font-bold text-[#005582]">
                <Upload className="h-3.5 w-3.5" />
                Upload
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadBrandAsset(f, "heroImageUrl");
                  }}
                />
              </label>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-bold text-slate-600">
              Hero Background Video (MP4 / WebM — auto-falls back to still image on slow connections)
            </label>
            <div className="flex items-center gap-3">
              <input
                value={form.heroVideoUrl || ""}
                onChange={(e) =>
                  setForm({ ...form, heroVideoUrl: e.target.value })
                }
                placeholder="/videos/hero-bg.mp4"
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono"
              />
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-sky-50 px-3 py-2 text-xs font-bold text-[#005582]">
                <Upload className="h-3.5 w-3.5" />
                Upload MP4
                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadBrandAsset(f, "heroVideoUrl");
                  }}
                />
              </label>
            </div>
          </div>

          {/* Announcement Banner */}
          <div className="rounded-2xl border border-sky-100 bg-sky-50/60 p-4 md:col-span-2">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-extrabold text-[#003b66]">
              <input
                type="checkbox"
                checked={form.announcementEnabled}
                onChange={(e) =>
                  setForm({ ...form, announcementEnabled: e.target.checked })
                }
                className="h-4 w-4 accent-[#00a8f3]"
              />
              Enable Top Seasonal Announcement Bar
            </label>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <input
                value={form.announcementText}
                onChange={(e) =>
                  setForm({ ...form, announcementText: e.target.value })
                }
                placeholder="Announcement text"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:col-span-2"
              />
              <input
                value={form.announcementLink}
                onChange={(e) =>
                  setForm({ ...form, announcementLink: e.target.value })
                }
                placeholder="/tailor-made"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Contact, Working Hours & About */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-extrabold text-[#002b4d]">
          Contact Details, About & Vision/Mission
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              Telephone
            </label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              WhatsApp Number (digits with country code)
            </label>
            <input
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              Email Address
            </label>
            <input
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              Office Address
            </label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-bold text-slate-600">
              About Company Description
            </label>
            <textarea
              rows={3}
              value={form.aboutDescription}
              onChange={(e) =>
                setForm({ ...form, aboutDescription: e.target.value })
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
              value={form.vision}
              onChange={(e) => setForm({ ...form, vision: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              Mission Statement
            </label>
            <textarea
              rows={3}
              value={form.mission}
              onChange={(e) => setForm({ ...form, mission: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
      </div>

      {/* 3. Navigation Scaling & SEO Controls */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#002b4d]">
            Navigation Menu, SEO & Scaling Controls
          </h2>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                customNavItems: [
                  ...form.customNavItems,
                  { label: "New Link", href: "/tours", enabled: true },
                ],
              })
            }
            className="inline-flex items-center gap-1 rounded-xl bg-sky-50 px-3 py-1.5 text-xs font-bold text-[#005582]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Nav Item
          </button>
        </div>

        <div className="mt-4 space-y-2">
          {form.customNavItems.map((nav, idx) => (
            <div key={idx} className="flex flex-wrap items-center gap-2">
              <input
                type="checkbox"
                checked={nav.enabled}
                onChange={(e) => {
                  const next = [...form.customNavItems];
                  next[idx] = { ...nav, enabled: e.target.checked };
                  setForm({ ...form, customNavItems: next });
                }}
                className="h-4 w-4 accent-[#00a8f3]"
              />
              <input
                value={nav.label}
                onChange={(e) => {
                  const next = [...form.customNavItems];
                  next[idx] = { ...nav, label: e.target.value };
                  setForm({ ...form, customNavItems: next });
                }}
                className="w-40 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold"
              />
              <input
                value={nav.href}
                onChange={(e) => {
                  const next = [...form.customNavItems];
                  next[idx] = { ...nav, href: e.target.value };
                  setForm({ ...form, customNavItems: next });
                }}
                className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-mono"
              />
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    customNavItems: form.customNavItems.filter(
                      (_, i) => i !== idx
                    ),
                  })
                }
                className="rounded-lg bg-rose-50 p-1.5 text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              SEO Title Template
            </label>
            <input
              value={form.seoTitleTemplate}
              onChange={(e) =>
                setForm({ ...form, seoTitleTemplate: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              SEO Keywords
            </label>
            <input
              value={form.seoKeywords}
              onChange={(e) => setForm({ ...form, seoKeywords: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs"
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-bold text-slate-600">
              Default SEO Meta Description
            </label>
            <textarea
              rows={2}
              value={form.seoDefaultDescription}
              onChange={(e) =>
                setForm({ ...form, seoDefaultDescription: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 md:col-span-2">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-extrabold text-amber-900">
                <AlertTriangle className="h-4 w-4" />
                Public Website Maintenance Mode
              </p>
              <p className="mt-0.5 text-[11px] text-amber-800">
                When enabled, visitors see a branded maintenance screen while
                Admins keep full access to /ogyec.
              </p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-amber-950">
              <input
                type="checkbox"
                checked={form.maintenanceMode}
                onChange={(e) =>
                  setForm({ ...form, maintenanceMode: e.target.checked })
                }
                className="h-4 w-4 accent-amber-600"
              />
              {form.maintenanceMode ? "Enabled" : "Disabled"}
            </label>
          </div>
        </div>
      </div>

      {/* Save Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {session.role === "admin" ? (
          <button
            type="button"
            onClick={resetDefaults}
            className="rounded-full border border-rose-200 bg-rose-50 px-5 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
          >
            Reset Content to Defaults
          </button>
        ) : (
          <span />
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#003b66] px-8 py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#005791] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving Settings..." : "Save All Site Settings"}
        </button>
      </div>
    </form>
  );
}
