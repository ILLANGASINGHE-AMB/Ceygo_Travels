import { NextResponse } from "next/server";
import { getAdminSession, hasRole } from "@/lib/auth";
import { getDatabase, mutateDatabase, saveDatabase } from "@/lib/db";
import { createDefaultDatabase } from "@/lib/default-data";
import { revalidatePublicSite } from "@/lib/revalidate";
import { dispatchBackgroundEvent } from "@/lib/inngest/events";
import type { CmsDatabase, SiteSettings } from "@/types/cms";

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!hasRole(session, "manager")) {
    return NextResponse.json(
      { error: "Manager or Admin role required to update site settings." },
      { status: 403 }
    );
  }

  const body = (await request.json()) as Partial<SiteSettings>;
  const updated = await mutateDatabase((db) => {
    db.settings = {
      ...db.settings,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    return db.settings;
  });

  revalidatePublicSite();
  return NextResponse.json({ settings: updated });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!hasRole(session, "admin")) {
    return NextResponse.json(
      { error: "Super Admin role required for scaling & system actions." },
      { status: 403 }
    );
  }

  const body = (await request.json()) as {
    action: "revalidate_cache" | "export_backup" | "import_backup" | "reset_defaults";
    backup?: Partial<CmsDatabase>;
  };

  if (body.action === "revalidate_cache") {
    const db = await getDatabase();
    revalidatePublicSite(db.tours.map((t) => `/tours/${t.slug}`));
    await dispatchBackgroundEvent({
      name: "cache.revalidated",
      data: { triggeredBy: session?.email, routesCount: db.tours.length + 7 },
    });
    return NextResponse.json({
      success: true,
      message: `Revalidated ${db.tours.length + 7} public routes and sitemap.`,
    });
  }

  if (body.action === "export_backup") {
    const db = await getDatabase();
    const { users: _users, ...exportable } = db;
    return NextResponse.json({
      exportedAt: new Date().toISOString(),
      backup: exportable,
    });
  }

  if (body.action === "import_backup" && body.backup) {
    const current = await getDatabase();
    const merged: CmsDatabase = {
      settings: body.backup.settings
        ? { ...current.settings, ...body.backup.settings }
        : current.settings,
      tours: Array.isArray(body.backup.tours) ? body.backup.tours : current.tours,
      testimonials: Array.isArray(body.backup.testimonials)
        ? body.backup.testimonials
        : current.testimonials,
      gallery: Array.isArray(body.backup.gallery)
        ? body.backup.gallery
        : current.gallery,
      faqs: Array.isArray(body.backup.faqs) ? body.backup.faqs : current.faqs,
      credentials: Array.isArray(body.backup.credentials)
        ? body.backup.credentials
        : current.credentials,
      inquiries: Array.isArray(body.backup.inquiries)
        ? body.backup.inquiries
        : current.inquiries,
      tailorMadeRequests: Array.isArray(body.backup.tailorMadeRequests)
        ? body.backup.tailorMadeRequests
        : current.tailorMadeRequests,
      outboundRequests: Array.isArray(body.backup.outboundRequests)
        ? body.backup.outboundRequests
        : current.outboundRequests,
      users: current.users, // Preserve existing admin users safely
    };
    await saveDatabase(merged);
    revalidatePublicSite(merged.tours.map((t) => `/tours/${t.slug}`));
    return NextResponse.json({
      success: true,
      message: "Backup restored successfully.",
    });
  }

  if (body.action === "reset_defaults") {
    const current = await getDatabase();
    const defaults = createDefaultDatabase();
    defaults.users = current.users;
    await saveDatabase(defaults);
    revalidatePublicSite();
    return NextResponse.json({
      success: true,
      message: "Content restored to CeyGo Travels default dataset.",
    });
  }

  return NextResponse.json({ error: "Unknown scaling action." }, { status: 400 });
}
