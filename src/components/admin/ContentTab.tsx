"use client";

import { useState } from "react";
import {
  Plus,
  Trash2,
  Save,
  Upload,
  Star,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";
import type { SafeCmsData } from "@/components/admin/AdminConsole";
import type {
  StatItem,
  Testimonial,
  TestimonialApprovalStatus,
  ValueProposition,
} from "@/types/cms";
import { FeedbackQrCard } from "@/components/FeedbackQrCard";

function getApprovalStatus(t: Testimonial): TestimonialApprovalStatus {
  if (t.approvalStatus) return t.approvalStatus;
  return t.published ? "approved" : "declined";
}

export function ContentTab({
  data,
  onRefresh,
  notify,
}: {
  data: SafeCmsData;
  onRefresh: () => Promise<void>;
  notify: (type: "success" | "error", text: string) => void;
}) {
  const [subTab, setSubTab] = useState<
    "testimonials" | "faqs" | "credentials" | "highlights"
  >("testimonials");
  const [reviewFilter, setReviewFilter] = useState<
    "all" | TestimonialApprovalStatus
  >("all");

  // New Testimonial
  const [rev, setRev] = useState({
    name: "",
    location: "",
    rating: 5,
    quote: "",
    tourName: "",
    sourcePermission: "Approved Guest Review",
  });

  // New FAQ
  const [faq, setFaq] = useState({
    question: "",
    answer: "",
    page: "both" as "home" | "about" | "both",
    category: "Planning",
  });

  // New Credential
  const [cred, setCred] = useState({
    title: "",
    issuer: "",
    description: "",
    documentUrl: "",
    status: "verified" as "verified" | "pending",
  });

  // Stats & Why Choose Us (saved inside settings)
  const [stats, setStats] = useState<StatItem[]>(data.settings.stats);
  const [whyList, setWhyList] = useState<ValueProposition[]>(
    data.settings.whyChooseUs
  );

  const addEntity = async (
    entity: "testimonials" | "faqs" | "credentials",
    item: Record<string, unknown>,
    reset: () => void
  ) => {
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity, item }),
    });
    if (res.ok) {
      notify("success", "Item published.");
      reset();
      await onRefresh();
    } else {
      notify("error", "Unable to save item.");
    }
  };

  const togglePublish = async (
    entity: "testimonials" | "faqs" | "credentials",
    id: string,
    published: boolean
  ) => {
    const res = await fetch("/api/admin/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity, item: { id, published } }),
    });
    if (res.ok) {
      notify("success", "Visibility updated.");
      await onRefresh();
    }
  };

  const moderateReview = async (
    id: string,
    approvalStatus: TestimonialApprovalStatus
  ) => {
    const published = approvalStatus === "approved";
    const res = await fetch("/api/admin/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "testimonials",
        item: { id, approvalStatus, published },
      }),
    });
    if (res.ok) {
      notify(
        "success",
        approvalStatus === "approved"
          ? "Review approved and published live on the website!"
          : "Review declined and hidden from the public website."
      );
      await onRefresh();
    } else {
      notify("error", "Unable to update review status.");
    }
  };

  const pendingReviewsCount = data.testimonials.filter(
    (t) => getApprovalStatus(t) === "pending"
  ).length;
  const approvedReviewsCount = data.testimonials.filter(
    (t) => getApprovalStatus(t) === "approved"
  ).length;
  const declinedReviewsCount = data.testimonials.filter(
    (t) => getApprovalStatus(t) === "declined"
  ).length;

  const filteredTestimonials = data.testimonials.filter((t) => {
    if (reviewFilter === "all") return true;
    return getApprovalStatus(t) === reviewFilter;
  });

  const deleteEntity = async (
    entity: "testimonials" | "faqs" | "credentials",
    id: string
  ) => {
    if (!confirm("Delete this entry?")) return;
    const res = await fetch(
      `/api/admin/content?entity=${entity}&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      notify("success", "Entry deleted.");
      await onRefresh();
    } else {
      notify("error", "Manager or Admin role required.");
    }
  };

  const uploadCredentialDoc = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const json = await res.json();
    if (res.ok) {
      setCred((prev) => ({ ...prev, documentUrl: json.url }));
      notify("success", "Document uploaded.");
    } else {
      notify("error", json.error || "Upload failed");
    }
    e.target.value = "";
  };

  const saveHighlights = async () => {
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stats, whyChooseUs: whyList }),
    });
    if (res.ok) {
      notify("success", "Statistics & Value Propositions updated!");
      await onRefresh();
    } else {
      notify("error", "Manager or Admin role required.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        {(
          [
            { key: "testimonials", label: `Testimonials (${data.testimonials.length})` },
            { key: "faqs", label: `FAQs (${data.faqs.length})` },
            { key: "credentials", label: `Credentials (${data.credentials.length})` },
            { key: "highlights", label: "Stats & Why Choose Us" },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setSubTab(t.key)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              subTab === t.key
                ? "bg-[#003b66] text-white"
                : "bg-slate-100 text-slate-600 hover:bg-sky-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TESTIMONIALS */}
      {subTab === "testimonials" && (
        <div className="space-y-5">
          <FeedbackQrCard
            variant="admin"
            brandName={data.settings.brandName}
            logoUrl={data.settings.logoUrl}
          />

          {/* Moderation Queue Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  {
                    key: "all",
                    label: `All Reviews (${data.testimonials.length})`,
                  },
                  {
                    key: "pending",
                    label: `Pending Approval (${pendingReviewsCount})`,
                  },
                  {
                    key: "approved",
                    label: `Approved / Live (${approvedReviewsCount})`,
                  },
                  {
                    key: "declined",
                    label: `Declined (${declinedReviewsCount})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setReviewFilter(tab.key)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    reviewFilter === tab.key
                      ? "bg-[#003b66] text-white"
                      : tab.key === "pending" && pendingReviewsCount > 0
                      ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                      : "bg-slate-100 text-slate-600 hover:bg-sky-50"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {pendingReviewsCount > 0 && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700">
                <Clock className="h-3.5 w-3.5" />
                {pendingReviewsCount} client review
                {pendingReviewsCount === 1 ? "" : "s"} awaiting approval
              </span>
            )}
          </div>

          {/* Moderation Cards */}
          {filteredTestimonials.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              No reviews in this category yet.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredTestimonials.map((t) => {
                const status = getApprovalStatus(t);
                return (
                  <div
                    key={t.id}
                    className={`rounded-3xl border bg-white p-5 shadow-sm ${
                      status === "pending"
                        ? "border-amber-300 ring-2 ring-amber-100"
                        : status === "approved"
                        ? "border-emerald-200/80"
                        : "border-slate-200 opacity-80"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-0.5 text-amber-400">
                          {Array.from({ length: t.rating }).map((_, i) => (
                            <Star key={i} className="h-3.5 w-3.5 fill-current" />
                          ))}
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            status === "approved"
                              ? "bg-emerald-50 text-emerald-700"
                              : status === "pending"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          {status === "approved" && (
                            <CheckCircle2 className="h-3 w-3" />
                          )}
                          {status === "pending" && <Clock className="h-3 w-3" />}
                          {status === "declined" && (
                            <XCircle className="h-3 w-3" />
                          )}
                          {status}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => deleteEntity("testimonials", t.id)}
                        title="Delete permanently"
                        className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-700">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <p className="mt-3 text-xs font-bold text-[#002b4d]">
                      {t.name} • {t.countryFlag ? `${t.countryFlag} ` : ""}
                      {t.location}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Source: {t.sourcePermission}
                    </p>

                    {/* Approve / Decline Action Buttons */}
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                      {status !== "approved" && (
                        <button
                          type="button"
                          onClick={() => moderateReview(t.id, "approved")}
                          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve & Publish
                        </button>
                      )}
                      {status !== "declined" && (
                        <button
                          type="button"
                          onClick={() => moderateReview(t.id, "declined")}
                          className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Decline
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Optional Manual Add Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addEntity(
                "testimonials",
                { ...rev, approvalStatus: "approved", published: true },
                () =>
                  setRev({
                    name: "",
                    location: "",
                    rating: 5,
                    quote: "",
                    tourName: "",
                    sourcePermission: "Approved Guest Review",
                  })
              );
            }}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h3 className="text-base font-extrabold text-[#002b4d]">
              Add Verified Customer Review Manually
            </h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <input
                required
                placeholder="Reviewer Name *"
                value={rev.name}
                onChange={(e) => setRev({ ...rev, name: e.target.value })}
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <input
                required
                placeholder="Country / Location *"
                value={rev.location}
                onChange={(e) => setRev({ ...rev, location: e.target.value })}
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <input
                placeholder="Tour Taken"
                value={rev.tourName}
                onChange={(e) => setRev({ ...rev, tourName: e.target.value })}
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <textarea
                required
                rows={3}
                placeholder="Approved customer review quote *"
                value={rev.quote}
                onChange={(e) => setRev({ ...rev, quote: e.target.value })}
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm sm:col-span-3"
              />
            </div>
            <div className="mt-3 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#003b66] px-6 py-2.5 text-xs font-bold text-white"
              >
                <Plus className="h-4 w-4" />
                Add & Approve Review
              </button>
            </div>
          </form>
        </div>
      )}

      {/* FAQS */}
      {subTab === "faqs" && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addEntity("faqs", faq, () =>
                setFaq({ question: "", answer: "", page: "both", category: "Planning" })
              );
            }}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h3 className="text-base font-extrabold text-[#002b4d]">Add FAQ</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <input
                required
                placeholder="Question *"
                value={faq.question}
                onChange={(e) => setFaq({ ...faq, question: e.target.value })}
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm sm:col-span-2"
              />
              <select
                value={faq.page}
                onChange={(e) =>
                  setFaq({
                    ...faq,
                    page: e.target.value as "home" | "about" | "both",
                  })
                }
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold"
              >
                <option value="both">Show on Home & About</option>
                <option value="home">Home Page Only</option>
                <option value="about">About Page Only</option>
              </select>
              <textarea
                required
                rows={3}
                placeholder="Clear, accurate answer *"
                value={faq.answer}
                onChange={(e) => setFaq({ ...faq, answer: e.target.value })}
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm sm:col-span-3"
              />
            </div>
            <div className="mt-3 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#003b66] px-6 py-2.5 text-xs font-bold text-white"
              >
                <Plus className="h-4 w-4" />
                Add FAQ
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {data.faqs.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#0076b3]">
                    {item.page}
                  </span>
                  <p className="mt-1.5 text-sm font-bold text-[#002b4d]">
                    {item.question}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">{item.answer}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      togglePublish("faqs", item.id, !item.published)
                    }
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      item.published
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {item.published ? "Live" : "Hidden"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteEntity("faqs", item.id)}
                    className="rounded-lg bg-rose-50 p-1.5 text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CREDENTIALS */}
      {subTab === "credentials" && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addEntity("credentials", cred, () =>
                setCred({
                  title: "",
                  issuer: "",
                  description: "",
                  documentUrl: "",
                  status: "verified",
                })
              );
            }}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h3 className="text-base font-extrabold text-[#002b4d]">
              Add Certification / License Credential
            </h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <input
                required
                placeholder="Credential Title (e.g., SLTDA License) *"
                value={cred.title}
                onChange={(e) => setCred({ ...cred, title: e.target.value })}
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <input
                required
                placeholder="Issuing Authority *"
                value={cred.issuer}
                onChange={(e) => setCred({ ...cred, issuer: e.target.value })}
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <select
                value={cred.status}
                onChange={(e) =>
                  setCred({
                    ...cred,
                    status: e.target.value as "verified" | "pending",
                  })
                }
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold"
              >
                <option value="verified">Verified</option>
                <option value="pending">Pending Verification</option>
              </select>
              <div className="flex gap-2 sm:col-span-3">
                <input
                  placeholder="Optional Certificate PDF / Image URL"
                  value={cred.documentUrl}
                  onChange={(e) =>
                    setCred({ ...cred, documentUrl: e.target.value })
                  }
                  className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-sky-50 px-4 py-2 text-xs font-bold text-[#005582]">
                  <Upload className="h-3.5 w-3.5" />
                  Upload PDF / Image
                  <input
                    type="file"
                    accept="application/pdf,image/*"
                    onChange={uploadCredentialDoc}
                    className="hidden"
                  />
                </label>
              </div>
              <textarea
                required
                rows={2}
                placeholder="Short description *"
                value={cred.description}
                onChange={(e) =>
                  setCred({ ...cred, description: e.target.value })
                }
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm sm:col-span-3"
              />
            </div>
            <div className="mt-3 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#003b66] px-6 py-2.5 text-xs font-bold text-white"
              >
                <Plus className="h-4 w-4" />
                Add Credential
              </button>
            </div>
          </form>

          <div className="grid gap-4 md:grid-cols-2">
            {data.credentials.map((c) => (
              <div
                key={c.id}
                className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    <ShieldCheck className="h-3 w-3" />
                    {c.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteEntity("credentials", c.id)}
                    className="rounded-lg bg-rose-50 p-1.5 text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-2 text-sm font-bold text-[#002b4d]">{c.title}</p>
                <p className="text-xs font-semibold text-[#0076b3]">{c.issuer}</p>
                <p className="mt-2 text-xs text-slate-600">{c.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STATS & WHY CHOOSE US */}
      {subTab === "highlights" && (
        <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h3 className="text-base font-extrabold text-[#002b4d]">
              Key Figures / Statistics
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {stats.map((s, idx) => (
                <div
                  key={s.id}
                  className="grid gap-2 rounded-2xl border border-slate-100 bg-slate-50 p-3"
                >
                  <input
                    value={s.value}
                    onChange={(e) => {
                      const next = [...stats];
                      next[idx] = { ...s, value: e.target.value };
                      setStats(next);
                    }}
                    placeholder="Metric Value (e.g., 100%)"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-bold"
                  />
                  <input
                    value={s.label}
                    onChange={(e) => {
                      const next = [...stats];
                      next[idx] = { ...s, label: e.target.value };
                      setStats(next);
                    }}
                    placeholder="Label"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                  />
                  <input
                    value={s.verifiedNote}
                    onChange={(e) => {
                      const next = [...stats];
                      next[idx] = { ...s, verifiedNote: e.target.value };
                      setStats(next);
                    }}
                    placeholder="Verification note"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-500"
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-base font-extrabold text-[#002b4d]">
              Why Choose CeyGo Travels? Value Propositions
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {whyList.map((w, idx) => (
                <div
                  key={w.id}
                  className="space-y-2 rounded-2xl border border-slate-100 bg-slate-50 p-3"
                >
                  <input
                    value={w.title}
                    onChange={(e) => {
                      const next = [...whyList];
                      next[idx] = { ...w, title: e.target.value };
                      setWhyList(next);
                    }}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-bold"
                  />
                  <textarea
                    rows={2}
                    value={w.description}
                    onChange={(e) => {
                      const next = [...whyList];
                      next[idx] = { ...w, description: e.target.value };
                      setWhyList(next);
                    }}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={saveHighlights}
              className="inline-flex items-center gap-2 rounded-full bg-[#003b66] px-7 py-3 text-xs font-bold text-white hover:bg-[#005582]"
            >
              <Save className="h-4 w-4" />
              Save Stats & Value Propositions
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
