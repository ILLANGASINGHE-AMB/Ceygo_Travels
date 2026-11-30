import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { mutateDatabase } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { dispatchBackgroundEvent } from "@/lib/inngest/events";

const inquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z.string().trim().max(40).optional().default(""),
  country: z.string().trim().max(80).optional().default(""),
  subject: z.string().trim().max(160).optional().default("General Website Inquiry"),
  tourSlug: z.string().trim().max(160).optional().default(""),
  tourTitle: z.string().trim().max(200).optional().default(""),
  message: z
    .string()
    .trim()
    .min(10, "Please share a few details about your inquiry (at least 10 characters)")
    .max(4000),
  website: z.string().optional().default(""), // honeypot field
});

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRateLimit(`inquiry:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = inquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Please check the required fields.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  // Honeypot anti-spam check
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({
      success: true,
      referenceCode: "CG-INQ-OK",
      message: "Thank you for contacting CeyGo Travels.",
    });
  }

  const now = new Date().toISOString();
  const refNum = Math.floor(1000 + Math.random() * 9000);
  const referenceCode = `CG-INQ-${refNum}`;

  const created = await mutateDatabase((db) => {
    const record = {
      id: crypto.randomUUID(),
      referenceCode,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      country: parsed.data.country,
      subject: parsed.data.subject || "General Website Inquiry",
      tourSlug: parsed.data.tourSlug,
      tourTitle: parsed.data.tourTitle,
      message: parsed.data.message,
      status: "new" as const,
      adminNotes: "",
      createdAt: now,
      updatedAt: now,
    };
    db.inquiries.unshift(record);
    return record;
  });

  await dispatchBackgroundEvent({
    name: "inquiry.created",
    data: {
      id: created.id,
      referenceCode: created.referenceCode,
      email: created.email,
      tourSlug: created.tourSlug,
    },
  });

  return NextResponse.json(
    {
      success: true,
      referenceCode: created.referenceCode,
      message:
        "Thank you! Your inquiry has been received by our Galle travel specialists. We will get back to you shortly.",
    },
    { status: 201 }
  );
}
