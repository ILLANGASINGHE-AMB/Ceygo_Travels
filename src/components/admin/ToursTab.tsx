"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Edit3,
  Trash2,
  Star,
  ExternalLink,
  Copy,
  Upload,
  X,
  Save,
} from "lucide-react";
import type { Tour, TourItineraryDay, TourStatus } from "@/types/cms";

const EMPTY_TOUR: Omit<Tour, "id" | "createdAt" | "updatedAt"> = {
  slug: "",
  title: "",
  shortDescription: "",
  overview: "",
  idealFor: "",
  category: "Cultural & Heritage",
  durationDays: 5,
  durationLabel: "5 Days / 4 Nights",
  startingPrice: 750,
  currency: "USD",
  priceNote: "Indicative starting rate per person — customized upon inquiry",
  coverImage: "/images/tours/sigiriya.jpg",
  galleryImages: ["/images/tours/sigiriya.jpg"],
  featured: false,
  status: "published",
  highlights: [""],
  specifications: [
    { label: "Duration", value: "5 Days / 4 Nights" },
    { label: "Tour Style", value: "Private Chauffeur-Guided" },
  ],
  itinerary: [
    {
      day: 1,
      title: "Arrival & Welcome to Sri Lanka",
      location: "Colombo Airport",
      description: "Warm airport greeting and scenic transfer to your first boutique hotel.",
    },
  ],
  destinations: [{ name: "Sigiriya", description: "Iconic UNESCO rock fortress." }],
  options: [
    { name: "Comfort (3–4 Star)", description: "Handpicked boutique hotels & private AC vehicle." },
  ],
  activities: ["Guided Heritage Discovery"],
  inclusions: [
    "Private air-conditioned vehicle & fuel",
    "Licensed English-speaking chauffeur-guide",
    "Handpicked hotel accommodation with breakfast",
  ],
  exclusions: ["International airfare & Sri Lanka visa", "Personal travel insurance"],
  seo: { metaTitle: "", metaDescription: "" },
  sortOrder: 10,
};

export function ToursTab({
  tours,
  onRefresh,
  notify,
}: {
  tours: Tour[];
  onRefresh: () => Promise<void>;
  notify: (type: "success" | "error", text: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | TourStatus>("all");
  const [editing, setEditing] = useState<
    (Omit<Tour, "id" | "createdAt" | "updatedAt"> & { id?: string }) | null
  >(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const filtered = tours.filter((t) => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (
      search.trim() &&
      !`${t.title} ${t.category} ${t.slug}`
        .toLowerCase()
        .includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleUploadImage = async (
    file: File,
    target: "cover" | "gallery"
  ) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Upload failed");
        return;
      }
      setEditing((prev) => {
        if (!prev) return prev;
        if (target === "cover") {
          return { ...prev, coverImage: json.url };
        }
        return { ...prev, galleryImages: [...prev.galleryImages, json.url] };
      });
      notify("success", "Image uploaded successfully.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);

    const cleanPayload = {
      ...editing,
      highlights: editing.highlights.map((s) => s.trim()).filter(Boolean),
      activities: editing.activities.map((s) => s.trim()).filter(Boolean),
      inclusions: editing.inclusions.map((s) => s.trim()).filter(Boolean),
      exclusions: editing.exclusions.map((s) => s.trim()).filter(Boolean),
      galleryImages: editing.galleryImages.map((s) => s.trim()).filter(Boolean),
      specifications: editing.specifications.filter((s) => s.label.trim()),
      destinations: editing.destinations.filter((d) => d.name.trim()),
      options: editing.options.filter((o) => o.name.trim()),
      itinerary: editing.itinerary
        .filter((day) => day.title.trim())
        .map((day, i) => ({ ...day, day: i + 1 })),
    };

    try {
      const res = await fetch("/api/admin/tours", {
        method: editing.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleanPayload),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Could not save tour.");
      } else {
        notify(
          "success",
          editing.id
            ? "Tour updated and live website refreshed!"
            : "New tour package created and published!"
        );
        setEditing(null);
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const quickUpdate = async (tour: Tour, patch: Partial<Tour>) => {
    const res = await fetch("/api/admin/tours", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: tour.id, ...patch }),
    });
    if (res.ok) {
      notify("success", `Updated "${tour.title}"`);
      await onRefresh();
    } else {
      notify("error", "Update failed.");
    }
  };

  const duplicateTour = async (tour: Tour) => {
    const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = tour;
    const res = await fetch("/api/admin/tours", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...rest,
        title: `${tour.title} (Copy)`,
        slug: `${tour.slug}-copy`,
        status: "draft",
        featured: false,
      }),
    });
    if (res.ok) {
      notify("success", "Tour duplicated as Draft.");
      await onRefresh();
    }
  };

  const deleteTour = async (tour: Tour) => {
    if (!confirm(`Delete "${tour.title}" permanently?`)) return;
    const res = await fetch(`/api/admin/tours?id=${encodeURIComponent(tour.id)}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (!res.ok) notify("error", json.error || "Delete failed.");
    else {
      notify("success", "Tour deleted.");
      await onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tours..."
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#00a8f3] sm:w-64"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | TourStatus)}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-bold text-slate-700"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_TOUR, sortOrder: tours.length + 1 })}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#003b66] px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#005791]"
        >
          <Plus className="h-4 w-4" />
          Add New Tour Package
        </button>
      </div>

      {/* Tours List */}
      <div className="grid gap-4">
        {filtered.map((tour) => (
          <div
            key={tour.id}
            className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:flex-row md:items-center md:justify-between"
          >
            <div className="flex items-start gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={tour.coverImage}
                alt={tour.title}
                className="h-20 w-28 shrink-0 rounded-2xl object-cover"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      tour.status === "published"
                        ? "bg-emerald-50 text-emerald-700"
                        : tour.status === "draft"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tour.status}
                  </span>
                  <span className="text-xs font-semibold text-[#0076b3]">
                    {tour.category}
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs text-slate-500">
                    {tour.durationLabel}
                  </span>
                  {tour.startingPrice !== null && (
                    <span className="text-xs font-bold text-[#002b4d]">
                      • {tour.currency} {tour.startingPrice}
                    </span>
                  )}
                </div>
                <h3 className="mt-1 text-base font-extrabold text-[#002b4d]">
                  {tour.title}
                </h3>
                <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                  /tours/{tour.slug} • {tour.itinerary.length} itinerary days
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => quickUpdate(tour, { featured: !tour.featured })}
                title="Toggle Featured on Homepage"
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold transition ${
                  tour.featured
                    ? "bg-amber-100 text-amber-800"
                    : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                }`}
              >
                <Star className={`h-3.5 w-3.5 ${tour.featured ? "fill-current" : ""}`} />
                Featured
              </button>

              <select
                value={tour.status}
                onChange={(e) =>
                  quickUpdate(tour, { status: e.target.value as TourStatus })
                }
                aria-label="Change tour status"
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-bold text-slate-700"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>

              <Link
                href={`/tours/${tour.slug}`}
                target="_blank"
                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                title="Preview live tour page"
              >
                <ExternalLink className="h-4 w-4" />
              </Link>

              <button
                type="button"
                onClick={() => duplicateTour(tour)}
                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                title="Duplicate tour"
              >
                <Copy className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setEditing({ ...tour })}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 px-3.5 py-2 text-xs font-bold text-[#005582] hover:bg-sky-100"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </button>

              <button
                type="button"
                onClick={() => deleteTour(tour)}
                className="rounded-xl bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                title="Delete tour"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Full Tour Editor Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-sm sm:p-6">
          <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-extrabold text-[#002b4d]">
                {editing.id ? `Edit Tour: ${editing.title}` : "Create New Tour Package"}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="flex-1 space-y-6 overflow-y-auto p-6"
            >
              {/* Core Fields */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    Tour Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.title}
                    onChange={(e) =>
                      setEditing({ ...editing, title: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    URL Slug (auto-generated if blank)
                  </label>
                  <input
                    type="text"
                    value={editing.slug}
                    onChange={(e) =>
                      setEditing({ ...editing, slug: e.target.value })
                    }
                    placeholder="cultural-triangle-explorer"
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    Category
                  </label>
                  <input
                    type="text"
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value })
                    }
                    placeholder="Cultural & Heritage / Wildlife & Safari / Beach & Coastal"
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    Duration Days
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={editing.durationDays}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        durationDays: Number(e.target.value) || 1,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    Duration Label
                  </label>
                  <input
                    type="text"
                    value={editing.durationLabel}
                    onChange={(e) =>
                      setEditing({ ...editing, durationLabel: e.target.value })
                    }
                    placeholder="6 Days / 5 Nights"
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    Starting Price (optional)
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={editing.currency}
                      onChange={(e) =>
                        setEditing({ ...editing, currency: e.target.value })
                      }
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold"
                    >
                      <option>USD</option>
                      <option>EUR</option>
                      <option>GBP</option>
                      <option>LKR</option>
                    </select>
                    <input
                      type="number"
                      value={editing.startingPrice ?? ""}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          startingPrice: e.target.value
                            ? Number(e.target.value)
                            : null,
                        })
                      }
                      placeholder="Leave blank for quote-only"
                      className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-4 pt-5">
                  <select
                    value={editing.status}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        status: e.target.value as TourStatus,
                      })
                    }
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                  <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={editing.featured}
                      onChange={(e) =>
                        setEditing({ ...editing, featured: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#00a8f3]"
                    />
                    Featured on Home
                  </label>
                </div>
              </div>

              {/* Cover Image */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <label className="mb-2 block text-xs font-bold uppercase text-slate-600">
                  Cover Photograph
                </label>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={editing.coverImage}
                    alt="Cover preview"
                    className="h-20 w-32 rounded-xl object-cover"
                  />
                  <input
                    type="text"
                    value={editing.coverImage}
                    onChange={(e) =>
                      setEditing({ ...editing, coverImage: e.target.value })
                    }
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#003b66] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#005582]">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Uploading..." : "Upload File"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadImage(f, "cover");
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Descriptions */}
              <div className="grid gap-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    Short Card Summary *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={editing.shortDescription}
                    onChange={(e) =>
                      setEditing({ ...editing, shortDescription: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    Detailed Overview
                  </label>
                  <textarea
                    rows={3}
                    value={editing.overview}
                    onChange={(e) =>
                      setEditing({ ...editing, overview: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    Ideal Traveler Profile
                  </label>
                  <input
                    type="text"
                    value={editing.idealFor}
                    onChange={(e) =>
                      setEditing({ ...editing, idealFor: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              {/* Line-separated Quick Editors for Highlights, Inclusions, Exclusions, Activities */}
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    Highlights (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={editing.highlights.join("\n")}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        highlights: e.target.value.split("\n"),
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    Signature Activities (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={editing.activities.join("\n")}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        activities: e.target.value.split("\n"),
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-emerald-700">
                    What&apos;s Included (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={editing.inclusions.join("\n")}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        inclusions: e.target.value.split("\n"),
                      })
                    }
                    className="w-full rounded-xl border border-emerald-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-rose-700">
                    What&apos;s Not Included (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={editing.exclusions.join("\n")}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        exclusions: e.target.value.split("\n"),
                      })
                    }
                    className="w-full rounded-xl border border-rose-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              {/* Day-by-Day Itinerary Builder */}
              <div className="rounded-2xl border border-slate-200 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#002b4d]">
                    Day-by-Day Itinerary ({editing.itinerary.length} Days)
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        itinerary: [
                          ...editing.itinerary,
                          {
                            day: editing.itinerary.length + 1,
                            title: "",
                            location: "",
                            description: "",
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-bold text-[#005582]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Day
                  </button>
                </div>

                <div className="space-y-3">
                  {editing.itinerary.map((day: TourItineraryDay, idx: number) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-100 bg-slate-50 p-3.5"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-extrabold text-[#003b66]">
                          Day {idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setEditing({
                              ...editing,
                              itinerary: editing.itinerary.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-xs font-bold text-rose-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          placeholder="Day title"
                          value={day.title}
                          onChange={(e) => {
                            const next = [...editing.itinerary];
                            next[idx] = { ...day, title: e.target.value };
                            setEditing({ ...editing, itinerary: next });
                          }}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Route / Location (e.g. Kandy → Ella)"
                          value={day.location}
                          onChange={(e) => {
                            const next = [...editing.itinerary];
                            next[idx] = { ...day, location: e.target.value };
                            setEditing({ ...editing, itinerary: next });
                          }}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Day description..."
                        value={day.description}
                        onChange={(e) => {
                          const next = [...editing.itinerary];
                          next[idx] = { ...day, description: e.target.value };
                          setEditing({ ...editing, itinerary: next });
                        }}
                        className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* SEO Metadata */}
              <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    SEO Meta Title
                  </label>
                  <input
                    type="text"
                    value={editing.seo?.metaTitle || ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        seo: { ...editing.seo, metaTitle: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    SEO Meta Description
                  </label>
                  <input
                    type="text"
                    value={editing.seo?.metaDescription || ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        seo: { ...editing.seo, metaDescription: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-full border border-slate-200 px-6 py-2.5 text-xs font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-[#003b66] px-7 py-2.5 text-xs font-bold text-white hover:bg-[#005791] disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Saving..." : "Save Tour Package"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
