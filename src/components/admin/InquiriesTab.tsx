"use client";

import { useState } from "react";
import {
  Download,
  Mail,
  MessageCircle,
  Trash2,
  Save,
  Calendar,
  Users,
} from "lucide-react";
import type {
  ContactInquiry,
  TailorMadeRequest,
  OutboundTourRequest,
  InquiryStatus,
} from "@/types/cms";

const STATUSES: InquiryStatus[] = [
  "new",
  "in_review",
  "quoted",
  "confirmed",
  "archived",
];

export function InquiriesTab({
  inquiries,
  tailorMadeRequests,
  outboundRequests,
  onRefresh,
  notify,
}: {
  inquiries: ContactInquiry[];
  tailorMadeRequests: TailorMadeRequest[];
  outboundRequests: OutboundTourRequest[];
  onRefresh: () => Promise<void>;
  notify: (type: "success" | "error", text: string) => void;
}) {
  const [view, setView] = useState<"tailor_made" | "outbound" | "inquiry">(
    "tailor_made"
  );
  const [statusFilter, setStatusFilter] = useState<"all" | InquiryStatus>("all");
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  const updateRecord = async (
    kind: "inquiry" | "tailor_made" | "outbound",
    id: string,
    patch: { status?: InquiryStatus; adminNotes?: string }
  ) => {
    const res = await fetch("/api/admin/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id, ...patch }),
    });
    if (res.ok) {
      notify("success", "Record updated.");
      await onRefresh();
    } else {
      notify("error", "Unable to update record.");
    }
  };

  const deleteRecord = async (
    kind: "inquiry" | "tailor_made" | "outbound",
    id: string
  ) => {
    if (!confirm("Delete this customer submission permanently?")) return;
    const res = await fetch(
      `/api/admin/inquiries?kind=${kind}&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      notify("success", "Record deleted.");
      await onRefresh();
    } else {
      notify("error", "Manager or Admin role required to delete.");
    }
  };

  const exportCsv = () => {
    const rows =
      view === "tailor_made"
        ? [
            [
              "Ref",
              "Status",
              "Name",
              "Email",
              "Phone",
              "Country",
              "Arrival",
              "Departure",
              "Nights",
              "Travelers",
              "Hotel",
              "Budget",
              "Preferred Contact",
            ],
            ...tailorMadeRequests.map((r) => [
              r.referenceCode,
              r.status,
              r.name,
              r.email,
              r.phone,
              r.country,
              r.arrivalDate,
              r.departureDate,
              String(r.totalNights),
              String(r.totalTravelers),
              r.accommodationType,
              `${r.budgetCurrency} ${r.budgetAmount ?? ""}`,
              r.preferredContact,
            ]),
          ]
        : view === "outbound"
        ? [
            [
              "Ref",
              "Status",
              "Name",
              "Email",
              "Country Code",
              "Phone",
              "Destination Country",
              "Adults",
              "Children",
              "Days",
              "Travel Date",
            ],
            ...outboundRequests.map((o) => [
              o.referenceCode,
              o.status,
              o.name,
              o.email,
              o.countryCode,
              o.phone,
              o.destinationCountry,
              String(o.adults),
              String(o.children),
              String(o.days),
              o.travelDate,
            ]),
          ]
        : [
            ["Ref", "Status", "Name", "Email", "Phone", "Country", "Tour/Subject", "Message"],
            ...inquiries.map((i) => [
              i.referenceCode,
              i.status,
              i.name,
              i.email,
              i.phone,
              i.country,
              i.tourTitle || i.subject,
              i.message.replace(/\n/g, " "),
            ]),
          ];

    const csv = rows
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ceygo-${view}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredTailor = tailorMadeRequests.filter(
    (r) => statusFilter === "all" || r.status === statusFilter
  );
  const filteredOutbound = outboundRequests.filter(
    (o) => statusFilter === "all" || o.status === statusFilter
  );
  const filteredInquiries = inquiries.filter(
    (i) => statusFilter === "all" || i.status === statusFilter
  );

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setView("tailor_made")}
            className={`rounded-full px-5 py-2 text-xs font-bold transition ${
              view === "tailor_made"
                ? "bg-[#003b66] text-white"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            Tailor-Made Requests ({tailorMadeRequests.length})
          </button>
          <button
            type="button"
            onClick={() => setView("outbound")}
            className={`rounded-full px-5 py-2 text-xs font-bold transition ${
              view === "outbound"
                ? "bg-[#003b66] text-white"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            Outbound Tours ({outboundRequests.length})
          </button>
          <button
            type="button"
            onClick={() => setView("inquiry")}
            className={`rounded-full px-5 py-2 text-xs font-bold transition ${
              view === "inquiry"
                ? "bg-[#003b66] text-white"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            Contact & Tour Inquiries ({inquiries.length})
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | InquiryStatus)
            }
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700"
          >
            <option value="all">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace("_", " ").toUpperCase()}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Tailor Made Requests List */}
      {view === "tailor_made" && (
        <div className="space-y-4">
          {filteredTailor.length === 0 ? (
            <div className="rounded-3xl bg-white p-12 text-center text-sm text-slate-500">
              No tailor-made tour requests matching this filter.
            </div>
          ) : (
            filteredTailor.map((req) => (
              <div
                key={req.id}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-sky-50 px-3 py-0.5 text-xs font-extrabold text-[#005582]">
                        {req.referenceCode}
                      </span>
                      <span className="text-base font-extrabold text-[#002b4d]">
                        {req.name}
                      </span>
                      <span className="text-xs text-slate-500">
                        ({req.country})
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {req.email} • {req.phone} • Preferred:{" "}
                      <strong className="text-[#003b66]">
                        {req.preferredContact}
                      </strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={req.status}
                      onChange={(e) =>
                        updateRecord("tailor_made", req.id, {
                          status: e.target.value as InquiryStatus,
                        })
                      }
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-[#002b4d]"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.replace("_", " ").toUpperCase()}
                        </option>
                      ))}
                    </select>
                    <a
                      href={`https://wa.me/${req.phone.replace(/[^\d]/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                    <a
                      href={`mailto:${req.email}?subject=Your CeyGo Travels Proposal (${req.referenceCode})`}
                      className="inline-flex items-center gap-1 rounded-xl bg-sky-50 px-3 py-2 text-xs font-bold text-[#005582] hover:bg-sky-100"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Email
                    </a>
                    <button
                      type="button"
                      onClick={() => deleteRecord("tailor_made", req.id)}
                      className="rounded-xl bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Brief Specs Grid */}
                <div className="mt-4 grid gap-3 rounded-2xl bg-slate-50 p-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#00a8f3]" />
                    <span>
                      <strong>{req.arrivalDate}</strong> →{" "}
                      <strong>{req.departureDate}</strong> ({req.totalNights}N)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#00a8f3]" />
                    <span>
                      {req.adults} Adults, {req.children} Kids, {req.infants} Inf
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Stay:</span>{" "}
                    <strong>{req.accommodationType}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Budget:</span>{" "}
                    <strong>
                      {req.budgetAmount
                        ? `${req.budgetCurrency} ${req.budgetAmount.toLocaleString()}`
                        : "Flexible"}
                    </strong>
                  </div>
                </div>

                {/* Interest Mix + Activities */}
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700">
                    Culture {req.interests.culture}%
                  </span>
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">
                    Wildlife {req.interests.wildlife}%
                  </span>
                  <span className="rounded-lg bg-sky-50 px-2.5 py-1 font-semibold text-sky-700">
                    Beaches {req.interests.beaches}%
                  </span>
                  <span className="rounded-lg bg-amber-50 px-2.5 py-1 font-semibold text-amber-700">
                    Adventure {req.interests.adventure}%
                  </span>
                  {req.requestedActivities.map((act) => (
                    <span
                      key={act}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-slate-600"
                    >
                      {act}
                    </span>
                  ))}
                </div>

                {req.specialRequirements && (
                  <p className="mt-3 rounded-xl bg-amber-50/60 p-3 text-xs text-slate-700">
                    <strong>Traveler Notes:</strong> {req.specialRequirements}
                  </p>
                )}

                {/* Internal Admin Notes */}
                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={notesDraft[req.id] ?? req.adminNotes}
                    onChange={(e) =>
                      setNotesDraft({ ...notesDraft, [req.id]: e.target.value })
                    }
                    placeholder="Add internal team note / quote amount..."
                    className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateRecord("tailor_made", req.id, {
                        adminNotes: notesDraft[req.id] ?? req.adminNotes,
                      })
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#003b66] px-4 py-2 text-xs font-bold text-white"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save Note
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Outbound Tour Queries List */}
      {view === "outbound" && (
        <div className="space-y-4">
          {filteredOutbound.length === 0 ? (
            <div className="rounded-3xl bg-white p-12 text-center text-sm text-slate-500">
              No outbound tour queries matching this filter yet.
            </div>
          ) : (
            filteredOutbound.map((req) => {
              const fullPhone = `${req.countryCode} ${req.phone}`.trim();
              return (
                <div
                  key={req.id}
                  className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-sky-50 px-3 py-0.5 text-xs font-extrabold text-[#005582]">
                          {req.referenceCode}
                        </span>
                        <span className="text-base font-extrabold text-[#002b4d]">
                          {req.name}
                        </span>
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
                          {req.destinationFlag} {req.destinationCountry}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {req.email} • {fullPhone}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={req.status}
                        onChange={(e) =>
                          updateRecord("outbound", req.id, {
                            status: e.target.value as InquiryStatus,
                          })
                        }
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-[#002b4d]"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s.replace("_", " ").toUpperCase()}
                          </option>
                        ))}
                      </select>
                      <a
                        href={`https://wa.me/${fullPhone.replace(/[^\d]/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                      <a
                        href={`mailto:${req.email}?subject=Your Outbound Tour Quote to ${req.destinationCountry} (${req.referenceCode})`}
                        className="inline-flex items-center gap-1 rounded-xl bg-sky-50 px-3 py-2 text-xs font-bold text-[#005582] hover:bg-sky-100"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Email
                      </a>
                      <button
                        type="button"
                        onClick={() => deleteRecord("outbound", req.id)}
                        className="rounded-xl bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 rounded-2xl bg-slate-50 p-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <span className="text-slate-400">Destination:</span>{" "}
                      <strong>
                        {req.destinationFlag} {req.destinationCountry}
                      </strong>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#00a8f3]" />
                      <span>
                        Date: <strong>{req.travelDate}</strong>
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Duration:</span>{" "}
                      <strong>{req.days} Days</strong>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-[#00a8f3]" />
                      <span>
                        <strong>{req.adults}</strong> Adults,{" "}
                        <strong>{req.children}</strong> Children
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={notesDraft[req.id] ?? req.adminNotes}
                      onChange={(e) =>
                        setNotesDraft({ ...notesDraft, [req.id]: e.target.value })
                      }
                      placeholder="Add internal follow-up / flight & hotel quote note..."
                      className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateRecord("outbound", req.id, {
                          adminNotes: notesDraft[req.id] ?? req.adminNotes,
                        })
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#003b66] px-4 py-2 text-xs font-bold text-white"
                    >
                      <Save className="h-3.5 w-3.5" />
                      Save Note
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* General & Tour Inquiries List */}
      {view === "inquiry" && (
        <div className="space-y-4">
          {filteredInquiries.length === 0 ? (
            <div className="rounded-3xl bg-white p-12 text-center text-sm text-slate-500">
              No inquiries matching this filter.
            </div>
          ) : (
            filteredInquiries.map((inq) => (
              <div
                key={inq.id}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-extrabold text-[#003b66]">
                        {inq.referenceCode}
                      </span>
                      <span className="text-base font-extrabold text-[#002b4d]">
                        {inq.name}
                      </span>
                      {inq.country && (
                        <span className="text-xs text-slate-500">
                          ({inq.country})
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {inq.email} {inq.phone ? `• ${inq.phone}` : ""}
                    </p>
                    <p className="mt-1.5 text-xs font-bold text-[#0076b3]">
                      {inq.tourTitle ? `Tour: ${inq.tourTitle}` : inq.subject}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={inq.status}
                      onChange={(e) =>
                        updateRecord("inquiry", inq.id, {
                          status: e.target.value as InquiryStatus,
                        })
                      }
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-[#002b4d]"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.replace("_", " ").toUpperCase()}
                        </option>
                      ))}
                    </select>
                    <a
                      href={`mailto:${inq.email}?subject=Re: ${inq.subject} (${inq.referenceCode})`}
                      className="inline-flex items-center gap-1 rounded-xl bg-sky-50 px-3 py-2 text-xs font-bold text-[#005582]"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Reply
                    </a>
                    <button
                      type="button"
                      onClick={() => deleteRecord("inquiry", inq.id)}
                      className="rounded-xl bg-rose-50 p-2 text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
                  {inq.message}
                </p>

                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={notesDraft[inq.id] ?? inq.adminNotes}
                    onChange={(e) =>
                      setNotesDraft({ ...notesDraft, [inq.id]: e.target.value })
                    }
                    placeholder="Add internal follow-up note..."
                    className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateRecord("inquiry", inq.id, {
                        adminNotes: notesDraft[inq.id] ?? inq.adminNotes,
                      })
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#003b66] px-4 py-2 text-xs font-bold text-white"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save Note
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
