import { NextResponse } from "next/server";
import { getAdminSession, hasRole } from "@/lib/auth";
import { mutateDatabase } from "@/lib/db";
import type { InquiryStatus } from "@/types/cms";

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!hasRole(session, "staff")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    kind: "inquiry" | "tailor_made" | "outbound";
    id: string;
    status?: InquiryStatus;
    adminNotes?: string;
  };

  if (!body.id || !body.kind) {
    return NextResponse.json({ error: "Missing kind or id." }, { status: 400 });
  }

  const updated = await mutateDatabase((db) => {
    const collection =
      body.kind === "tailor_made"
        ? db.tailorMadeRequests
        : body.kind === "outbound"
        ? db.outboundRequests
        : db.inquiries;
    const target = collection.find((item) => item.id === body.id);
    if (!target) return null;
    if (body.status) target.status = body.status;
    if (body.adminNotes !== undefined) target.adminNotes = body.adminNotes;
    target.updatedAt = new Date().toISOString();
    return target;
  });

  if (!updated) {
    return NextResponse.json({ error: "Record not found." }, { status: 404 });
  }

  return NextResponse.json({ item: updated });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!hasRole(session, "manager")) {
    return NextResponse.json(
      { error: "Manager or Admin role required to delete inquiries." },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("kind");
  const id = searchParams.get("id");

  if (
    !id ||
    (kind !== "inquiry" && kind !== "tailor_made" && kind !== "outbound")
  ) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  await mutateDatabase((db) => {
    if (kind === "tailor_made") {
      db.tailorMadeRequests = db.tailorMadeRequests.filter((i) => i.id !== id);
    } else if (kind === "outbound") {
      db.outboundRequests = db.outboundRequests.filter((i) => i.id !== id);
    } else {
      db.inquiries = db.inquiries.filter((i) => i.id !== id);
    }
  });

  return NextResponse.json({ success: true });
}
