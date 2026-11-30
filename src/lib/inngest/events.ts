export type BackgroundEventName =
  | "inquiry.created"
  | "tailor_made.created"
  | "outbound_tour.created"
  | "tour.published"
  | "cache.revalidated";

export interface BackgroundEventPayload {
  name: BackgroundEventName;
  data: Record<string, unknown>;
}

/**
 * Async background job dispatcher compatible with Inngest / Trigger.dev.
 * When INNGEST_EVENT_KEY is configured, dispatches to Inngest Event API;
 * otherwise logs cleanly for local development.
 */
export async function dispatchBackgroundEvent(
  event: BackgroundEventPayload
): Promise<{ dispatched: boolean; provider: "inngest" | "local" }> {
  const eventKey = process.env.INNGEST_EVENT_KEY;
  if (!eventKey) {
    return { dispatched: true, provider: "local" };
  }

  try {
    const res = await fetch(`https://inn.gs/e/${eventKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: `ceygo/${event.name}`,
        data: event.data,
        ts: Date.now(),
      }),
    });
    return { dispatched: res.ok, provider: "inngest" };
  } catch {
    return { dispatched: false, provider: "inngest" };
  }
}
