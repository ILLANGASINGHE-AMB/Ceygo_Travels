"use client";

import { useState } from "react";
import { Upload, Plus, Trash2, Star } from "lucide-react";
import type { GalleryItem } from "@/types/cms";

export function GalleryTab({
  gallery,
  onRefresh,
  notify,
}: {
  gallery: GalleryItem[];
  onRefresh: () => Promise<void>;
  notify: (type: "success" | "error", text: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Heritage");
  const [imageUrl, setImageUrl] = useState("");
  const [altText, setAltText] = useState("");
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) notify("error", json.error || "Upload failed");
      else {
        setImageUrl(json.url);
        if (!title) setTitle(file.name.replace(/\.[^.]+$/, ""));
        notify("success", `Uploaded via ${json.provider} storage.`);
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl.trim() || !title.trim()) {
      notify("error", "Please upload an image (or enter URL) and provide a title.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity: "gallery",
          item: {
            title,
            category,
            imageUrl,
            altText: altText || title,
            caption,
            featured: true,
          },
        }),
      });
      if (!res.ok) notify("error", "Failed to add gallery photo.");
      else {
        notify("success", "Photo added to live gallery!");
        setTitle("");
        setImageUrl("");
        setAltText("");
        setCaption("");
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleFeatured = async (item: GalleryItem) => {
    const res = await fetch("/api/admin/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "gallery",
        item: { id: item.id, featured: !item.featured },
      }),
    });
    if (res.ok) {
      notify("success", "Gallery visibility updated.");
      await onRefresh();
    }
  };

  const deleteItem = async (id: string) => {
    if (!confirm("Remove this photo from the gallery?")) return;
    const res = await fetch(
      `/api/admin/content?entity=gallery&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      notify("success", "Photo removed.");
      await onRefresh();
    } else {
      notify("error", "Manager or Admin role required to delete.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload & Add Card */}
      <form
        onSubmit={handleAdd}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="text-base font-extrabold text-[#002b4d]">
          Add Photo to Visual Showcase
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              Photo Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Sunset over Mirissa Bay"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              Category
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Heritage / Highlands / Wildlife / Beaches"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              Upload Image or Paste URL *
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/uploads/photo.jpg"
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-sky-50 px-3.5 py-2 text-xs font-bold text-[#005582] hover:bg-sky-100">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? "..." : "Upload"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-bold text-slate-600">
              Caption
            </label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Short descriptive caption shown in the lightbox"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">
              Accessible Alt Text
            </label>
            <input
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Describe the image for screen readers"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#003b66] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#005582]"
          >
            <Plus className="h-4 w-4" />
            {saving ? "Adding..." : "Add to Gallery"}
          </button>
        </div>
      </form>

      {/* Media Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {gallery.map((item) => (
          <div
            key={item.id}
            className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="relative aspect-[16/10] bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.imageUrl}
                alt={item.altText}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#003b66]">
                {item.category}
              </span>
            </div>
            <div className="p-4">
              <p className="text-sm font-extrabold text-[#002b4d]">
                {item.title}
              </p>
              <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                {item.caption || item.altText}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => toggleFeatured(item)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${
                    item.featured
                      ? "bg-amber-100 text-amber-800"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <Star className={`h-3 w-3 ${item.featured ? "fill-current" : ""}`} />
                  {item.featured ? "Shown on Home" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteItem(item.id)}
                  className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
