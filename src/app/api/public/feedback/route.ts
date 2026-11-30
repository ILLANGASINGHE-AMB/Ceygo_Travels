import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { mutateDatabase } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";

const feedbackSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  country: z.string().trim().min(2, "Please select your country").max(100),
  countryFlag: z.string().trim().max(16).optional().default(""),
  feedback: z
    .string()
    .trim()
    .min(8, "Please share a few words about your experience")
    .max(1200),
  rating: z.coerce
    .number()
    .int()
    .min(1, "Please select a star rating")
    .max(5, "Rating must be between 1 and 5"),
  website: z.string().optional().default(""), // honeypot
});

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRateLimit(`feedback:${ip}`, 8, 60_000);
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

  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ||
          "Please fill in all required feedback fields.",
      },
      { status: 400 }
    );
  }

  // Honeypot spam protection
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({
      success: true,
      message: "Thank you for your feedback!",
    });
  }

  const now = new Date().toISOString();
  const created = await mutateDatabase((db) => {
    const review = {
      id: crypto.randomUUID(),
      name: parsed.data.name,
      location: parsed.data.country,
      countryFlag: parsed.data.countryFlag,
      rating: parsed.data.rating,
      quote: parsed.data.feedback,
      tourName: "",
      sourcePermission: "QR Code Guest Feedback",
      approvalStatus: "pending" as const,
      published: false,
      sortOrder: 0,
      createdAt: now,
    };

    // Place newest guest review at the top of the Admin moderation queue
    db.testimonials.unshift(review);
    db.testimonials.forEach((item, index) => {
      item.sortOrder = index + 1;
    });
    return review;
  });

  return NextResponse.json(
    {
      success: true,
      review: created,
      message:
        "Thank you for sharing your experience! Your feedback has been received and will appear on our website once approved by our team.",
    },
    { status: 201 }
  );
}
