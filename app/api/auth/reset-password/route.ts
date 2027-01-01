import { createHash } from "node:crypto";
import { createSession, hashPassword, setSessionCookie } from "@/lib/auth";
import { dbGet, dbRemove, dbUpdate, eq, nowMs } from "@/lib/db";
import { clientIp, rateLimit, tooManyRequests, waitText } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const limit = await rateLimit("reset-ip", clientIp(req), 10, 15 * 60 * 1000);
  if (!limit.allowed) return tooManyRequests(limit, `Too many attempts. Try again in ${waitText(limit.retryAfterSec)}.`);
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const token = String(body.token ?? "");
  const password = String(body.password ?? "");
  if (password.length < 8) return Response.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const row = await dbGet<{ user_id: string; expires_at: number; used_at: number | null }>("password_resets", [eq("token_hash", tokenHash)]);
  if (!row || Number(row.expires_at) < nowMs() || row.used_at) {
    return Response.json({ error: "This reset link is invalid or has expired." }, { status: 400 });
  }
  await dbUpdate("users", [eq("id", row.user_id)], { password_hash: hashPassword(password) });
  await dbUpdate("password_resets", [eq("token_hash", tokenHash)], { used_at: nowMs() });
  await dbRemove("sessions", [eq("user_id", row.user_id)]);
  const session = await createSession(row.user_id);
  await setSessionCookie(session);
  return Response.json({ ok: true });
}
