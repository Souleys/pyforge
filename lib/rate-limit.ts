// Fixed-window rate limiter stored in the rate_limits table, so limits hold
// across server instances. Local SQLite and hosted Supabase use the same table.

import { dbGet, dbRemove, dbUpsert, eq } from "./db";

export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  /** Seconds until the window resets. At least 1. */
  retryAfterSec: number;
};

/** Count one request for this name and key. Returns whether it is allowed. */
export async function rateLimit(name: string, key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
  const now = Date.now();
  const id = `${name}:${key}`.slice(0, 300);
  const row = await dbGet<{ count?: number; reset_at?: number }>("rate_limits", [eq("id", id)]);
  const resetAt = Number(row?.reset_at ?? 0);
  const fresh = !row || resetAt <= now;
  const count = fresh ? 1 : Number(row?.count ?? 0) + 1;
  const nextReset = fresh ? now + windowMs : resetAt;
  await dbUpsert("rate_limits", { id, count, reset_at: nextReset }, ["id"]);
  const retryAfterSec = Math.max(1, Math.ceil((nextReset - now) / 1000));
  if (count > limit) return { allowed: false, limit, remaining: 0, retryAfterSec };
  return { allowed: true, limit, remaining: Math.max(0, limit - count), retryAfterSec };
}

/** Clear one bucket. Used after a successful sign-in so it does not count against the user. */
export async function resetRateLimit(name: string, key: string): Promise<void> {
  await dbRemove("rate_limits", [eq("id", `${name}:${key}`.slice(0, 300))]);
}

export async function resetAllRateLimits(): Promise<void> {
  await dbRemove("rate_limits", []);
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
