import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { mutateDatabase } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { dispatchBackgroundEvent } from "@/lib/inngest/events";

const outboundTourSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(120),
  email: z.string().trim().email("Please enter a valid email address"),
  countryCode: z.string().trim().min(1, "Please select a country code").max(12),
  phone: z.string().trim().min(5, "Please enter a valid phone number").max(30),
  destinationCountry: z
    .string()
    .trim()
    .min(2, "Please select a destination country")
    .max(100),
  destinationCountryCode: z.string().trim().max(12).optional().default(""),
  destinationFlag: z.string().trim().max(16).optional().default("🌍"),
  adults: z.coerce.number().int().min(1, "At least 1 adult is required").max(100),
  children: z.coerce.number().int().min(0, "Children must be 0 or more").max(50),
  days: z.coerce.number().int().min(1, "Duration must be at least 1 day").max(90),
  travelDate: z.string().trim().min(8, "Please choose a travel date"),
  website: z.string().optional().default(""), // honeypot
});

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRateLimit(`outbound:${ip}`, 10, 60_000);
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
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = outboundTourSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ||
          "Please fill in all required fields accurately.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  // Honeypot spam protection
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({
      success: true,
      referenceCode: "CG-OUT-OK",
      message: "Your outbound tour query has been submitted.",
    });
  }

  const now = new Date().toISOString();
  const referenceCode = `CG-OUT-${Math.floor(3000 + Math.random() * 7000)}`;

  const created = await mutateDatabase((db) => {
    const record = {
      id: crypto.randomUUID(),
      referenceCode,
      name: parsed.data.name,
      email: parsed.data.email,
      countryCode: parsed.data.countryCode,
      phone: parsed.data.phone,
      destinationCountry: parsed.data.destinationCountry,
      destinationCountryCode: parsed.data.destinationCountryCode,
      destinationFlag: parsed.data.destinationFlag,
      adults: parsed.data.adults,
      children: parsed.data.children,
      days: parsed.data.days,
      travelDate: parsed.data.travelDate,
      status: "new" as const,
      adminNotes: "",
      createdAt: now,
      updatedAt: now,
    };
    if (!Array.isArray(db.outboundRequests)) {
      db.outboundRequests = [];
    }
    db.outboundRequests.unshift(record);
    return record;
  });

  await dispatchBackgroundEvent({
    name: "outbound_tour.created",
    data: {
      id: created.id,
      referenceCode: created.referenceCode,
      destinationCountry: created.destinationCountry,
      days: created.days,
    },
  });

  return NextResponse.json(
    {
      success: true,
      referenceCode: created.referenceCode,
      message: `Thank you, ${created.name}! Your outbound tour query for ${created.destinationFlag} ${created.destinationCountry} (${created.days} days) has been sent to our travel specialists.`,
    },
    { status: 201 }
  );
}
