"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Compass,
  Inbox,
  Image as ImageIcon,
  FileText,
  Type,
  Settings,
  Users,
  LogOut,
  ExternalLink,
  RefreshCw,
  Menu,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import type { CmsDatabase, AdminUser } from "@/types/cms";
import type { AdminSession } from "@/lib/auth";
import { DevelopedByCredit } from "@/components/DevelopedByCredit";
import { OverviewTab } from "@/components/admin/OverviewTab";
import { ToursTab } from "@/components/admin/ToursTab";
import { InquiriesTab } from "@/components/admin/InquiriesTab";
import { GalleryTab } from "@/components/admin/GalleryTab";
import { ContentTab } from "@/components/admin/ContentTab";
import { WebsiteTextTab } from "@/components/admin/WebsiteTextTab";
import { SettingsTab } from "@/components/admin/SettingsTab";
import { UsersTab } from "@/components/admin/UsersTab";

export type SafeAdminUser = Omit<AdminUser, "passwordHash">;

export interface AdminTelemetry {
  persistenceMode: "supabase" | "local";
  supabaseConnected: boolean;
  storageMode: string;
  sentryConfigured: boolean;
  posthogConfigured: boolean;
  inngestConfigured: boolean;
  turnstileConfigured: boolean;
}

export interface SafeCmsData extends Omit<CmsDatabase, "users"> {
  users: SafeAdminUser[];
}

type TabKey =
  | "overview"
  | "tours"
  | "inquiries"
  | "gallery"
  | "content"
  | "website_text"
  | "settings"
  | "users";

export function AdminConsole({
  initialSession,
}: {
  initialSession: AdminSession;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [data, setData] = useState<SafeCmsData | null>(null);
  const [telemetry, setTelemetry] = useState<AdminTelemetry | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const notify = useCallback((type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((current) => (current?.text === text ? null : current));
    }, 4500);
  }, []);

  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/bootstrap", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/ogyec/login");
        return;
      }
      const json = await res.json();
      setData(json.data);
      setTelemetry(json.telemetry);
    } catch {
      notify("error", "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  }, [router, notify]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/ogyec/login");
    router.refresh();
  };

  const newLeadsCount =
    (data?.inquiries.filter((i) => i.status === "new").length ?? 0) +
    (data?.tailorMadeRequests.filter((r) => r.status === "new").length ?? 0) +
    (data?.outboundRequests?.filter((o) => o.status === "new").length ?? 0);

  const pendingReviewsCount =
    data?.testimonials.filter((t) => t.approvalStatus === "pending").length ?? 0;

  const navItems: Array<{
    key: TabKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { key: "overview", label: "Dashboard & Scaling", icon: LayoutDashboard },
    { key: "tours", label: "Tours & Itineraries", icon: Compass },
    {
      key: "inquiries",
      label: "Inquiries & Requests",
      icon: Inbox,
      badge: newLeadsCount > 0 ? newLeadsCount : undefined,
    },
    { key: "gallery", label: "Gallery & Media", icon: ImageIcon },
    {
      key: "content",
      label: "Reviews, FAQs & Trust",
      icon: FileText,
      badge: pendingReviewsCount > 0 ? pendingReviewsCount : undefined,
    },
    { key: "website_text", label: "Website Text & Copy", icon: Type },
    { key: "settings", label: "Site Settings & SEO", icon: Settings },
    { key: "users", label: "Team & RBAC Roles", icon: Users },
  ];

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Branded Admin Sidebar — Fixed & Independent of Page Scroll */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-72 shrink-0 flex-col bg-[#00233e] text-slate-200 transition-transform lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <Link href="/ogyec" className="inline-flex items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={
                !data?.settings.logoUrl ||
                data.settings.logoUrl === "/images/logo-tp.png"
                  ? "/images/logo-tp-light.png"
                  : data.settings.logoUrl
              }
              alt="CeyGo Travels"
              className="h-10 w-auto object-contain"
            />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-white/10 px-6 py-4">
          <p className="text-xs font-bold uppercase tracking-wider text-sky-300">
            Signed in as
          </p>
          <p className="mt-0.5 truncate text-sm font-bold text-white">
            {initialSession.name}
          </p>
          <div className="mt-1 flex items-center gap-2">
            <span className="rounded-full bg-sky-400/20 px-2.5 py-0.5 text-[11px] font-bold uppercase text-sky-200">
              {initialSession.role}
            </span>
            <span className="truncate text-[11px] text-slate-400">
              {initialSession.email}
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveTab(item.key);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-[#00a8f3] text-white shadow-md shadow-sky-950/30"
                    : "text-slate-300 hover:bg-white/8 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-white/10 p-4">
          <Link
            href="/"
            target="_blank"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-sky-100 transition hover:bg-white/10"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Live Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500/15 px-4 py-2.5 text-xs font-bold text-rose-200 transition hover:bg-rose-500/25"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
          <div className="pt-1 text-center">
            <DevelopedByCredit dark className="text-xs" />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col overflow-x-clip lg:pl-72">
        {/* Top Admin Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3.5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-extrabold text-[#002b4d] sm:text-xl">
                {navItems.find((n) => n.key === activeTab)?.label}
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                CeyGo Travels Enterprise CMS, Booking CRM & Scaling Controls
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {data?.settings.maintenanceMode && (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                Maintenance Mode ON
              </span>
            )}
            <button
              type="button"
              onClick={refreshData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </header>

        {/* Floating Toast */}
        {toast && (
          <div className="fixed right-5 top-20 z-50">
            <div
              className={`flex items-center gap-2.5 rounded-2xl px-5 py-3.5 text-sm font-semibold shadow-2xl ${
                toast.type === "success"
                  ? "bg-emerald-600 text-white"
                  : "bg-rose-600 text-white"
              }`}
            >
              {toast.type === "success" ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <AlertCircle className="h-4 w-4" />
              )}
              {toast.text}
            </div>
          </div>
        )}

        {/* Active Panel Content */}
        <main className="flex-1 p-4 sm:p-8">
          {!data || !telemetry ? (
            <div className="flex h-80 flex-col items-center justify-center rounded-3xl bg-white shadow-sm">
              <div className="relative flex h-28 w-28 items-center justify-center">
                <svg
                  viewBox="0 0 120 120"
                  className="animate-ceygo-orbit absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  <circle
                    cx="60"
                    cy="60"
                    r="54"
                    fill="none"
                    stroke="#00a8f3"
                    strokeWidth="2.5"
                    strokeDasharray="90 35"
                    strokeLinecap="round"
                  />
                </svg>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/logo-tp.png"
                  alt="CeyGo Travels"
                  className="animate-ceygo-logo-float h-14 w-auto object-contain"
                />
              </div>
              <p className="mt-4 text-xs font-bold uppercase tracking-widest text-[#005582]">
                Loading CeyGo Admin Panel...
              </p>
            </div>
          ) : (
            <div key={activeTab} className="animate-ceygo-page-enter">
              {activeTab === "overview" && (
                <OverviewTab
                  data={data}
                  telemetry={telemetry}
                  session={initialSession}
                  onNavigate={(tab) => setActiveTab(tab)}
                  onRefresh={refreshData}
                  notify={notify}
                />
              )}
              {activeTab === "tours" && (
                <ToursTab
                  tours={data.tours}
                  onRefresh={refreshData}
                  notify={notify}
                />
              )}
              {activeTab === "inquiries" && (
                <InquiriesTab
                  inquiries={data.inquiries}
                  tailorMadeRequests={data.tailorMadeRequests}
                  outboundRequests={data.outboundRequests || []}
                  onRefresh={refreshData}
                  notify={notify}
                />
              )}
              {activeTab === "gallery" && (
                <GalleryTab
                  gallery={data.gallery}
                  onRefresh={refreshData}
                  notify={notify}
                />
              )}
              {activeTab === "content" && (
                <ContentTab
                  data={data}
                  onRefresh={refreshData}
                  notify={notify}
                />
              )}
              {activeTab === "website_text" && (
                <WebsiteTextTab
                  settings={data.settings}
                  onRefresh={refreshData}
                  notify={notify}
                />
              )}
              {activeTab === "settings" && (
                <SettingsTab
                  settings={data.settings}
                  session={initialSession}
                  onRefresh={refreshData}
                  notify={notify}
                />
              )}
              {activeTab === "users" && (
                <UsersTab
                  users={data.users}
                  session={initialSession}
                  onRefresh={refreshData}
                  notify={notify}
                />
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
