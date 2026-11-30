"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, AlertCircle, ArrowLeft, ShieldCheck } from "lucide-react";
import { DevelopedByCredit } from "@/components/DevelopedByCredit";

export default function OgyecAdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@ceygotravels.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
      } else {
        router.push("/ogyec");
        router.refresh();
      }
    } catch {
      setError("Unable to reach authentication server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#001d35] via-[#00335a] to-[#00598a] px-4 py-12">
      <div className="w-full max-w-md rounded-[2rem] bg-white p-8 shadow-2xl sm:p-10">
        <div className="text-center">
          <Link href="/" className="inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-tp.png"
              alt="CeyGo Travels"
              className="mx-auto h-14 w-auto object-contain"
            />
          </Link>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#006c96]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin & Scaling Portal
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-[#002b4d]">
            Sign In to Control Panel
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Manage tours, inquiries, media, SEO, and website scaling settings.
          </p>
        </div>

        {error && (
          <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00a8f3] focus:ring-2 focus:ring-sky-100"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#003b66] to-[#0076b3] py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-900/20 transition hover:from-[#004f85] hover:to-[#0094dd] disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-sky-100 bg-sky-50/70 p-4 text-xs text-[#003b66]">
          <p className="font-bold">Default Local Admin Credentials:</p>
          <p className="mt-1 font-mono text-[11px]">
            Email: admin@ceygotravels.com
            <br />
            Pass: CeyGoAdmin@2026
          </p>
          <button
            type="button"
            onClick={() => {
              setEmail("admin@ceygotravels.com");
              setPassword("CeyGoAdmin@2026");
            }}
            className="mt-2 font-bold text-[#0076b3] underline hover:text-[#003b66]"
          >
            Auto-fill demo credentials
          </button>
        </div>

        <div className="mt-6 flex flex-col items-center gap-3 border-t border-slate-100 pt-5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#003b66]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to CeyGo Travels Website
          </Link>
          <DevelopedByCredit />
        </div>
      </div>
    </div>
  );
}
