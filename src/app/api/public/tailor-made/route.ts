import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { mutateDatabase } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { dispatchBackgroundEvent } from "@/lib/inngest/events";

const tailorMadeSchema = z.object({
  arrivalDate: z.string().min(8, "Please select an arrival date"),
  departureDate: z.string().min(8, "Please select a departure date"),
  adults: z.coerce.number().int().min(1, "At least 1 adult is required").max(50),
  children: z.coerce.number().int().min(0).max(30).default(0),
  infants: z.coerce.number().int().min(0).max(15).default(0),
  interests: z.object({
    culture: z.coerce.number().min(0).max(100),
    wildlife: z.coerce.number().min(0).max(100),
    beaches: z.coerce.number().min(0).max(100),
    adventure: z.coerce.number().min(0).max(100),
  }),
  accommodationType: z.string().trim().min(2).max(100),
  budgetAmount: z.union([z.coerce.number().min(0).max(500000), z.null()]).optional().default(null),
  budgetCurrency: z.string().trim().min(3).max(5).default("USD"),
  transportPreference: z.string().trim().max(120).optional().default(""),
  mealPlan: z.string().trim().max(120).optional().default(""),
  guideLanguage: z.string().trim().max(80).optional().default("English"),
  requestedActivities: z.array(z.string().trim().max(100)).max(30).default([]),
  preferredContact: z.enum(["Email", "Phone Call", "WhatsApp"]).default("WhatsApp"),
  name: z.string().trim().min(2, "Please enter your full name").max(120),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z.string().trim().min(5, "Please enter a valid phone / WhatsApp number").max(40),
  country: z.string().trim().min(2, "Please enter your country").max(80),
  specialRequirements: z.string().trim().max(3000).optional().default(""),
  privacyAccepted: z.literal(true, {
    errorMap: () => ({ message: "Please accept the Privacy Policy to submit your request." }),
  }),
  website: z.string().optional().default(""),
});

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRateLimit(`tailor:${ip}`, 8, 60_000);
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

  const parsed = tailorMadeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Please verify all required fields.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({
      success: true,
      referenceCode: "CG-TM-OK",
      message: "Your tailor-made tour request has been received.",
    });
  }

  const start = new Date(parsed.data.arrivalDate);
  const end = new Date(parsed.data.departureDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return NextResponse.json(
      { error: "Departure date must be on or after the arrival date." },
      { status: 400 }
    );
  }

  const totalNights = Math.max(
    1,
    Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  );
  const totalTravelers =
    parsed.data.adults + parsed.data.children + parsed.data.infants;
  const now = new Date().toISOString();
  const referenceCode = `CG-TM-${Math.floor(2000 + Math.random() * 8000)}`;

  const created = await mutateDatabase((db) => {
    const record = {
      id: crypto.randomUUID(),
      referenceCode,
      arrivalDate: parsed.data.arrivalDate,
      departureDate: parsed.data.departureDate,
      totalNights,
      adults: parsed.data.adults,
      children: parsed.data.children,
      infants: parsed.data.infants,
      totalTravelers,
      interests: parsed.data.interests,
      accommodationType: parsed.data.accommodationType,
      budgetAmount: parsed.data.budgetAmount,
      budgetCurrency: parsed.data.budgetCurrency,
      transportPreference: parsed.data.transportPreference,
      mealPlan: parsed.data.mealPlan,
      guideLanguage: parsed.data.guideLanguage,
      requestedActivities: parsed.data.requestedActivities,
      preferredContact: parsed.data.preferredContact,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      country: parsed.data.country,
      specialRequirements: parsed.data.specialRequirements,
      status: "new" as const,
      adminNotes: "",
      createdAt: now,
      updatedAt: now,
    };
    db.tailorMadeRequests.unshift(record);
    return record;
  });

  await dispatchBackgroundEvent({
    name: "tailor_made.created",
    data: {
      id: created.id,
      referenceCode: created.referenceCode,
      travelers: created.totalTravelers,
      nights: created.totalNights,
    },
  });

  return NextResponse.json(
    {
      success: true,
      referenceCode: created.referenceCode,
      totalNights,
      totalTravelers,
      message:
        "Your custom Sri Lanka journey brief has been received! Our local travel designers will prepare a bespoke day-by-day proposal for you.",
    },
    { status: 201 }
  );
}
