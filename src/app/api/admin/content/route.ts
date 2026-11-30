import crypto from "crypto";
import { NextResponse } from "next/server";
import { getAdminSession, hasRole } from "@/lib/auth";
import { mutateDatabase } from "@/lib/db";
import { revalidatePublicSite } from "@/lib/revalidate";

type EntityKind = "testimonials" | "gallery" | "faqs" | "credentials";

function isEntityKind(value: string | null): value is EntityKind {
  return (
    value === "testimonials" ||
    value === "gallery" ||
    value === "faqs" ||
    value === "credentials"
  );
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!hasRole(session, "staff")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    entity: string;
    item: Record<string, unknown>;
  };

  if (!isEntityKind(body.entity)) {
    return NextResponse.json({ error: "Invalid entity type." }, { status: 400 });
  }

  const now = new Date().toISOString();
  const created = await mutateDatabase((db) => {
    const id = crypto.randomUUID();
    if (body.entity === "testimonials") {
      const rec = {
        id,
        name: String(body.item.name || "Guest Traveler"),
        location: String(body.item.location || ""),
        rating: Math.min(5, Math.max(1, Number(body.item.rating) || 5)),
        quote: String(body.item.quote || ""),
        tourName: String(body.item.tourName || ""),
        sourcePermission: String(body.item.sourcePermission || "Approved Review"),
        approvalStatus:
          (body.item.approvalStatus as "pending" | "approved" | "declined") ||
          "approved",
        published: body.item.published !== false,
        sortOrder: db.testimonials.length + 1,
        createdAt: now,
      };
      db.testimonials.push(rec);
      return rec;
    }
    if (body.entity === "gallery") {
      const rec = {
        id,
        title: String(body.item.title || "Sri Lanka Highlight"),
        category: String(body.item.category || "Heritage"),
        imageUrl: String(body.item.imageUrl || "/images/tours/sigiriya.jpg"),
        altText: String(body.item.altText || body.item.title || "CeyGo Travels photo"),
        caption: String(body.item.caption || ""),
        featured: body.item.featured !== false,
        sortOrder: db.gallery.length + 1,
        createdAt: now,
      };
      db.gallery.push(rec);
      return rec;
    }
    if (body.entity === "faqs") {
      const rec = {
        id,
        question: String(body.item.question || ""),
        answer: String(body.item.answer || ""),
        page: (body.item.page as "home" | "about" | "both") || "both",
        category: String(body.item.category || "General"),
        published: body.item.published !== false,
        sortOrder: db.faqs.length + 1,
      };
      db.faqs.push(rec);
      return rec;
    }
    const rec = {
      id,
      title: String(body.item.title || ""),
      issuer: String(body.item.issuer || ""),
      description: String(body.item.description || ""),
      documentUrl: String(body.item.documentUrl || ""),
      status: (body.item.status as "verified" | "pending") || "pending",
      published: body.item.published !== false,
      sortOrder: db.credentials.length + 1,
    };
    db.credentials.push(rec);
    return rec;
  });

  revalidatePublicSite();
  return NextResponse.json({ item: created }, { status: 201 });
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!hasRole(session, "staff")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    entity: string;
    item: Record<string, unknown> & { id?: string };
  };

  if (!isEntityKind(body.entity) || !body.item?.id) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const entityKey: EntityKind = body.entity;
  const updated = await mutateDatabase((db) => {
    const list = db[entityKey] as Array<{ id: string }>;
    const idx = list.findIndex((entry) => entry.id === body.item.id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...body.item, id: list[idx].id };
    return list[idx];
  });

  if (!updated) {
    return NextResponse.json({ error: "Record not found." }, { status: 404 });
  }

  revalidatePublicSite();
  return NextResponse.json({ item: updated });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!hasRole(session, "manager")) {
    return NextResponse.json(
      { error: "Manager or Admin role required to delete content." },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const entity = searchParams.get("entity");
  const id = searchParams.get("id");

  if (!isEntityKind(entity) || !id) {
    return NextResponse.json({ error: "Missing entity or id." }, { status: 400 });
  }

  await mutateDatabase((db) => {
    if (entity === "testimonials") {
      db.testimonials = db.testimonials.filter((i) => i.id !== id);
    } else if (entity === "gallery") {
      db.gallery = db.gallery.filter((i) => i.id !== id);
    } else if (entity === "faqs") {
      db.faqs = db.faqs.filter((i) => i.id !== id);
    } else if (entity === "credentials") {
      db.credentials = db.credentials.filter((i) => i.id !== id);
    }
  });

  revalidatePublicSite();
  return NextResponse.json({ success: true });
}
