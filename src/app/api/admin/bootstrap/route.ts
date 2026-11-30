import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDatabase, getPersistenceMode } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await getDatabase();
  const safeUsers = db.users.map(({ passwordHash: _ignored, ...rest }) => rest);

  return NextResponse.json({
    session,
    data: {
      ...db,
      users: safeUsers,
    },
    telemetry: {
      persistenceMode: getPersistenceMode(),
      supabaseConnected: Boolean(
        process.env.NEXT_PUBLIC_SUPABASE_URL &&
          process.env.SUPABASE_SERVICE_ROLE_KEY
      ),
      storageMode: Boolean(
        process.env.NEXT_PUBLIC_SUPABASE_URL &&
          process.env.SUPABASE_SERVICE_ROLE_KEY
      )
        ? "Supabase Storage"
        : "Local Public Uploads",
      sentryConfigured: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
      posthogConfigured: Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY),
      inngestConfigured: Boolean(process.env.INNGEST_EVENT_KEY),
      turnstileConfigured: Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY),
    },
  });
}
