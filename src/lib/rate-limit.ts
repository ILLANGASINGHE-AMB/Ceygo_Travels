interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const bucket = new Map<string, RateLimitEntry>();

/**
 * Simple sliding-window rate limiter for public API routes.
 * Complements Cloudflare WAF & Rate Limiting in production.
 */
export function checkRateLimit(
  key: string,
  limit = 15,
  windowMs = 60_000
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const current = bucket.get(key);

  if (!current || now > current.resetAt) {
    const entry = { count: 1, resetAt: now + windowMs };
    bucket.set(key, entry);
    return { allowed: true, remaining: limit - 1, resetAt: entry.resetAt };
  }

  if (current.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: current.resetAt };
  }

  current.count += 1;
  bucket.set(key, current);
  return {
    allowed: true,
    remaining: Math.max(0, limit - current.count),
    resetAt: current.resetAt,
  };
}
