import crypto from "crypto";
import { NextResponse } from "next/server";
import { getAdminSession, hasRole } from "@/lib/auth";
import { getDatabase, mutateDatabase } from "@/lib/db";
import { revalidatePublicSite } from "@/lib/revalidate";
import type { Tour } from "@/types/cms";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = await getDatabase();
  return NextResponse.json({ tours: db.tours });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!hasRole(session, "staff")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload: Partial<Tour>;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!payload.title?.trim()) {
    return NextResponse.json({ error: "Tour title is required." }, { status: 400 });
  }

  const now = new Date().toISOString();
  const created = await mutateDatabase((db) => {
    const baseSlug = slugify(payload.slug || payload.title || "tour");
    let finalSlug = baseSlug || `tour-${Date.now()}`;
    let counter = 2;
    while (db.tours.some((t) => t.slug === finalSlug)) {
      finalSlug = `${baseSlug}-${counter++}`;
    }

    const tour: Tour = {
      id: crypto.randomUUID(),
      slug: finalSlug,
      title: payload.title!.trim(),
      shortDescription: payload.shortDescription?.trim() || "",
      overview: payload.overview?.trim() || "",
      idealFor: payload.idealFor?.trim() || "",
      category: payload.category?.trim() || "Cultural & Heritage",
      durationDays: Number(payload.durationDays) || 5,
      durationLabel:
        payload.durationLabel?.trim() ||
        `${Number(payload.durationDays) || 5} Days / ${Math.max(1, (Number(payload.durationDays) || 5) - 1)} Nights`,
      startingPrice:
        payload.startingPrice === null || payload.startingPrice === undefined || payload.startingPrice === ("" as unknown as number)
          ? null
          : Number(payload.startingPrice),
      currency: payload.currency || "USD",
      priceNote: payload.priceNote || "Indicative starting rate per person",
      coverImage: payload.coverImage || "/images/tours/sigiriya.jpg",
      galleryImages: Array.isArray(payload.galleryImages) ? payload.galleryImages : [],
      featured: Boolean(payload.featured),
      status: payload.status || "published",
      highlights: Array.isArray(payload.highlights) ? payload.highlights : [],
      specifications: Array.isArray(payload.specifications) ? payload.specifications : [],
      itinerary: Array.isArray(payload.itinerary) ? payload.itinerary : [],
      destinations: Array.isArray(payload.destinations) ? payload.destinations : [],
      options: Array.isArray(payload.options) ? payload.options : [],
      activities: Array.isArray(payload.activities) ? payload.activities : [],
      inclusions: Array.isArray(payload.inclusions) ? payload.inclusions : [],
      exclusions: Array.isArray(payload.exclusions) ? payload.exclusions : [],
      seo: payload.seo || {},
      sortOrder: payload.sortOrder ?? db.tours.length + 1,
      createdAt: now,
      updatedAt: now,
    };
    db.tours.push(tour);
    return tour;
  });

  revalidatePublicSite([`/tours/${created.slug}`]);
  return NextResponse.json({ tour: created }, { status: 201 });
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!hasRole(session, "staff")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload: Partial<Tour> & { id?: string };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!payload.id) {
    return NextResponse.json({ error: "Tour id is required." }, { status: 400 });
  }

  const updated = await mutateDatabase((db) => {
    const idx = db.tours.findIndex((t) => t.id === payload.id);
    if (idx === -1) return null;
    const existing = db.tours[idx];
    const nextSlug = payload.slug ? slugify(payload.slug) : existing.slug;
    const merged: Tour = {
      ...existing,
      ...payload,
      id: existing.id,
      slug: nextSlug || existing.slug,
      updatedAt: new Date().toISOString(),
    };
    db.tours[idx] = merged;
    return merged;
  });

  if (!updated) {
    return NextResponse.json({ error: "Tour not found." }, { status: 404 });
  }

  revalidatePublicSite([`/tours/${updated.slug}`]);
  return NextResponse.json({ tour: updated });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!hasRole(session, "manager")) {
    return NextResponse.json(
      { error: "Manager or Admin role required to delete tours." },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing tour id." }, { status: 400 });
  }

  const removed = await mutateDatabase((db) => {
    const found = db.tours.find((t) => t.id === id);
    if (!found) return null;
    db.tours = db.tours.filter((t) => t.id !== id);
    return found;
  });

  if (!removed) {
    return NextResponse.json({ error: "Tour not found." }, { status: 404 });
  }

  revalidatePublicSite([`/tours/${removed.slug}`]);
  return NextResponse.json({ success: true });
}
