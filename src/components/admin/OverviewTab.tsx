"use client";

import { useState } from "react";
import {
  Compass,
  Inbox,
  Sparkles,
  Image as ImageIcon,
  Server,
  RefreshCw,
  Download,
  Upload,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import type { SafeCmsData, AdminTelemetry } from "@/components/admin/AdminConsole";
import type { AdminSession } from "@/lib/auth";

export function OverviewTab({
  data,
  telemetry,
  session,
  onNavigate,
  onRefresh,
  notify,
}: {
  data: SafeCmsData;
  telemetry: AdminTelemetry;
  session: AdminSession;
  onNavigate: (
    tab: "tours" | "inquiries" | "gallery" | "content" | "settings" | "users"
  ) => void;
  onRefresh: () => Promise<void>;
  notify: (type: "success" | "error", text: string) => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);

  const publishedTours = data.tours.filter((t) => t.status === "published").length;
  const openInquiries = data.inquiries.filter(
    (i) => i.status === "new" || i.status === "in_review"
  ).length;
  const openTailor = data.tailorMadeRequests.filter(
    (r) => r.status === "new" || r.status === "in_review"
  ).length;

  const triggerRevalidate = async () => {
    setBusy("revalidate");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "revalidate_cache" }),
      });
      const json = await res.json();
      if (!res.ok) notify("error", json.error || "Revalidation failed");
      else notify("success", json.message);
    } finally {
      setBusy(null);
    }
  };

  const exportBackup = async () => {
    setBusy("export");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "export_backup" }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Export failed");
        return;
      }
      const blob = new Blob([JSON.stringify(json.backup, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ceygo-travels-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      notify("success", "Full CMS backup JSON downloaded.");
    } finally {
      setBusy(null);
    }
  };

  const importBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy("import");
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "import_backup", backup: parsed }),
      });
      const json = await res.json();
      if (!res.ok) notify("error", json.error || "Backup restore failed");
      else {
        notify("success", json.message);
        await onRefresh();
      }
    } catch {
      notify("error", "Invalid JSON backup file.");
    } finally {
      setBusy(null);
      e.target.value = "";
    }
  };

  const stackChecks = [
    {
      name: "Database Engine",
      status: telemetry.supabaseConnected ? "Supabase PostgreSQL" : "Local JSON Store (Supabase Ready)",
      active: true,
    },
    {
      name: "File Storage",
      status: telemetry.storageMode,
      active: true,
    },
    {
      name: "Sentry Monitoring",
      status: telemetry.sentryConfigured ? "Connected" : "Set NEXT_PUBLIC_SENTRY_DSN",
      active: telemetry.sentryConfigured,
    },
    {
      name: "PostHog Analytics",
      status: telemetry.posthogConfigured ? "Connected" : "Set NEXT_PUBLIC_POSTHOG_KEY",
      active: telemetry.posthogConfigured,
    },
    {
      name: "Inngest Async Jobs",
      status: telemetry.inngestConfigured ? "Connected" : "Set INNGEST_EVENT_KEY",
      active: telemetry.inngestConfigured,
    },
    {
      name: "Cloudflare Turnstile",
      status: telemetry.turnstileConfigured ? "Active" : "Honeypot + Rate Limit Active",
      active: telemetry.turnstileConfigured,
    },
  ];

  return (
    <div className="space-y-7">
      {/* KPI Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate("tours")}
          className="rounded-3xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:border-sky-300 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-2xl bg-sky-50 p-3 text-[#0076b3]">
              <Compass className="h-5 w-5" />
            </span>
            <span className="text-xs font-bold text-slate-400">
              {data.tours.length} total
            </span>
          </div>
          <p className="mt-4 text-3xl font-extrabold text-[#002b4d]">
            {publishedTours}
          </p>
          <p className="mt-1 text-xs font-semibold text-slate-500">
            Published Tour Packages
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("inquiries")}
          className="rounded-3xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:border-sky-300 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-2xl bg-emerald-50 p-3 text-emerald-600">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="text-xs font-bold text-slate-400">
              {data.tailorMadeRequests.length} total
            </span>
          </div>
          <p className="mt-4 text-3xl font-extrabold text-[#002b4d]">
            {openTailor}
          </p>
          <p className="mt-1 text-xs font-semibold text-slate-500">
            Active Tailor-Made Requests
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("inquiries")}
          className="rounded-3xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:border-sky-300 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-2xl bg-amber-50 p-3 text-amber-600">
              <Inbox className="h-5 w-5" />
            </span>
            <span className="text-xs font-bold text-slate-400">
              {data.inquiries.length} total
            </span>
          </div>
          <p className="mt-4 text-3xl font-extrabold text-[#002b4d]">
            {openInquiries}
          </p>
          <p className="mt-1 text-xs font-semibold text-slate-500">
            Open Contact / Tour Inquiries
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("gallery")}
          className="rounded-3xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:border-sky-300 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-2xl bg-indigo-50 p-3 text-indigo-600">
              <ImageIcon className="h-5 w-5" />
            </span>
            <span className="text-xs font-bold text-slate-400">
              {data.testimonials.length} reviews
            </span>
          </div>
          <p className="mt-4 text-3xl font-extrabold text-[#002b4d]">
            {data.gallery.length}
          </p>
          <p className="mt-1 text-xs font-semibold text-slate-500">
            Gallery Showcase Images
          </p>
        </button>
      </div>

      {/* Scaling & Infrastructure Console */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#002b4d]">
                <Server className="h-5 w-5 text-[#00a8f3]" />
                Enterprise Stack & Scaling Readiness
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Aligned with Next.js + Vercel + Cloudflare + Supabase + Inngest + Sentry + PostHog
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {stackChecks.map((item) => (
              <div
                key={item.name}
                className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5"
              >
                {item.active ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                )}
                <div>
                  <p className="text-xs font-bold text-[#002b4d]">{item.name}</p>
                  <p className="text-[11px] text-slate-500">{item.status}</p>
                </div>
              </div>
            ))}
          </div>

          {session.role === "admin" && (
            <div className="mt-6 flex flex-wrap gap-2.5 border-t border-slate-100 pt-5">
              <button
                type="button"
                disabled={busy !== null}
                onClick={triggerRevalidate}
                className="inline-flex items-center gap-2 rounded-xl bg-[#003b66] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#005582] disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${busy === "revalidate" ? "animate-spin" : ""}`}
                />
                Revalidate All Public Routes & Sitemap
              </button>

              <button
                type="button"
                disabled={busy !== null}
                onClick={exportBackup}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" />
                Export JSON Backup
              </button>

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
                <Upload className="h-3.5 w-3.5" />
                Restore JSON Backup
                <input
                  type="file"
                  accept="application/json"
                  onChange={importBackup}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </div>

        {/* Recent Activity Feed */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#002b4d]">
              Latest Customer Leads
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("inquiries")}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0076b3] hover:underline"
            >
              Open CRM
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {data.tailorMadeRequests.slice(0, 3).map((req) => (
              <div
                key={req.id}
                className="rounded-2xl border border-sky-100 bg-sky-50/50 p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#003b66]">
                    {req.name}
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-[#0076b3]">
                    Tailor-Made • {req.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {req.totalNights} nights • {req.totalTravelers} guests •{" "}
                  {req.accommodationType}
                </p>
              </div>
            ))}

            {data.inquiries.slice(0, 3).map((inq) => (
              <div
                key={inq.id}
                className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#002b4d]">
                    {inq.name}
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                    Inquiry • {inq.status}
                  </span>
                </div>
                <p className="mt-1 line-clamp-1 text-xs text-slate-600">
                  {inq.tourTitle || inq.subject}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center gap-2 rounded-2xl bg-emerald-50/70 p-3 text-xs text-emerald-900">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Changes saved in Admin immediately revalidate the live public site.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
