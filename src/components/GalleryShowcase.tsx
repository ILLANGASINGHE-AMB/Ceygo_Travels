"use client";

import { useState, useMemo } from "react";
import { X, ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import type { GalleryItem } from "@/types/cms";

export function GalleryShowcase({ items }: { items: GalleryItem[] }) {
  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.category)));
    return ["All", ...unique];
  }, [items]);

  const [activeCategory, setActiveCategory] = useState("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filtered = useMemo(() => {
    if (activeCategory === "All") return items;
    return items.filter((i) => i.category === activeCategory);
  }, [items, activeCategory]);

  const currentItem =
    lightboxIndex !== null ? filtered[lightboxIndex] ?? null : null;

  return (
    <div>
      {/* Category Filters */}
      <div className="mb-8 flex flex-wrap justify-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setActiveCategory(cat);
              setLightboxIndex(null);
            }}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
              activeCategory === cat
                ? "bg-[#003b66] text-white shadow-md shadow-sky-900/20"
                : "bg-slate-100 text-slate-600 hover:bg-sky-50 hover:text-[#006c96]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Responsive Image Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightboxIndex(idx)}
            className="group relative aspect-[16/10] overflow-hidden rounded-3xl bg-slate-100 text-left shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00a8f3]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.imageUrl}
              alt={item.altText}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#00233e]/80 via-[#00233e]/10 to-transparent opacity-80 transition group-hover:opacity-95" />
            <div className="absolute right-4 top-4 rounded-full bg-white/90 p-2 text-[#003b66] opacity-0 shadow-md transition group-hover:opacity-100">
              <ZoomIn className="h-4 w-4" />
            </div>
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <span className="inline-block rounded-full bg-sky-400/25 px-2.5 py-0.5 text-[11px] font-semibold text-sky-200 backdrop-blur-sm">
                {item.category}
              </span>
              <h3 className="mt-1.5 text-base font-bold">{item.title}</h3>
              {item.caption && (
                <p className="mt-0.5 line-clamp-1 text-xs text-slate-200">
                  {item.caption}
                </p>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox Modal */}
      {currentItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#001526]/92 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-5xl overflow-hidden rounded-3xl bg-[#00233e] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close gallery preview"
              className="absolute right-4 top-4 z-10 rounded-full bg-black/50 p-2.5 text-white transition hover:bg-black/80"
            >
              <X className="h-5 w-5" />
            </button>

            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + filtered.length) % filtered.length
                    )
                  }
                  aria-label="Previous image"
                  className="absolute left-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/50 p-2.5 text-white transition hover:bg-black/80"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % filtered.length)
                  }
                  aria-label="Next image"
                  className="absolute right-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/50 p-2.5 text-white transition hover:bg-black/80"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            <div className="aspect-[16/10] w-full bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentItem.imageUrl}
                alt={currentItem.altText}
                className="h-full w-full object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 text-white">
              <div>
                <p className="text-base font-bold">{currentItem.title}</p>
                {currentItem.caption && (
                  <p className="text-sm text-slate-300">{currentItem.caption}</p>
                )}
              </div>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-sky-300">
                {lightboxIndex + 1} / {filtered.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
