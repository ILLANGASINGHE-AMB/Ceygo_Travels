import { NextResponse } from "next/server";
import { getPersistenceMode } from "@/lib/db";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "ceygo-travels-web",
    timestamp: new Date().toISOString(),
    stack: {
      persistence: getPersistenceMode(),
      supabaseConfigured: Boolean(
        process.env.NEXT_PUBLIC_SUPABASE_URL &&
          process.env.SUPABASE_SERVICE_ROLE_KEY
      ),
      sentryConfigured: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
      posthogConfigured: Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY),
      inngestConfigured: Boolean(process.env.INNGEST_EVENT_KEY),
      turnstileConfigured: Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY),
    },
  });
}
