// Small in-memory fixed-window rate limiter. The app runs as one Node process
// with a local SQLite file, so memory is enough. Limits reset on restart.

type Bucket = { count: number; resetAt: number };
type Store = Map<string, Bucket>;

declare global {
  // eslint-disable-next-line no-var
  var __pyforgeRateLimits: Store | undefined;
}

function store(): Store {
  if (!globalThis.__pyforgeRateLimits) globalThis.__pyforgeRateLimits = new Map();
  return globalThis.__pyforgeRateLimits;
}

export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  /** Seconds until the window resets. At least 1. */
  retryAfterSec: number;
};

/** Count one request for this name and key. Returns whether it is allowed. */
export function rateLimit(name: string, key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const s = store();
  if (s.size > 5000) {
    for (const [k, b] of s) if (b.resetAt <= now) s.delete(k);
  }
  const id = `${name}:${key}`;
  let bucket = s.get(id);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    s.set(id, bucket);
  }
  bucket.count += 1;
  const retryAfterSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
  if (bucket.count > limit) {
    return { allowed: false, limit, remaining: 0, retryAfterSec };
  }
  return { allowed: true, limit, remaining: limit - bucket.count, retryAfterSec };
}

/** Clear one bucket. Used after a successful sign-in so it does not count against the user. */
export function resetRateLimit(name: string, key: string): void {
  store().delete(`${name}:${key}`);
}

export function resetAllRateLimits(): void {
  store().clear();
}

/** Best-effort client address from common proxy headers, or "local". */
export function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const real = req.headers.get("x-real-ip")?.trim();
  if (real) return real;
  return "local";
}

/** Human duration for an error message: "45 seconds" or "3 minutes". */
export function waitText(seconds: number): string {
  if (seconds < 60) return `${seconds} second${seconds === 1 ? "" : "s"}`;
  const minutes = Math.ceil(seconds / 60);
  return `${minutes} minute${minutes === 1 ? "" : "s"}`;
}

export function tooManyRequests(result: RateLimitResult, message: string): Response {
  return Response.json(
    { error: message, retryAfter: result.retryAfterSec },
    { status: 429, headers: { "Retry-After": String(result.retryAfterSec) } }
  );
}
