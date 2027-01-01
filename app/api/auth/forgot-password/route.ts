import { createHash, randomBytes } from "node:crypto";
import { findUserByEmail } from "@/lib/auth";
import { dbInsert, dbRemove, eq, lt, nowMs } from "@/lib/db";
import { appOrigin, mailConfigured, sendMail } from "@/lib/mail";
import { clientIp, rateLimit, tooManyRequests, waitText } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const ip = clientIp(req);
  const limit = await rateLimit("forgot-ip", ip, 8, 15 * 60 * 1000);
  if (!limit.allowed) return tooManyRequests(limit, `Too many reset requests. Try again in ${waitText(limit.retryAfterSec)}.`);
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const email = String(body.email ?? "").trim().toLowerCase();
  const generic = { ok: true, message: "If an account exists for that email, a reset link is on its way." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json(generic);
  const user = await findUserByEmail(email);
  if (!user) return Response.json(generic);
  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  await dbRemove("password_resets", [eq("user_id", user.id)]);
  await dbRemove("password_resets", [lt("expires_at", nowMs())]);
  await dbInsert("password_resets", {
    token_hash: tokenHash,
    user_id: user.id,
    expires_at: nowMs() + 60 * 60 * 1000,
    created_at: nowMs(),
  });
  const link = `${appOrigin(req)}/reset-password?token=${token}`;
  if (mailConfigured()) {
    const sent = await sendMail(user.email, "Reset your PyForge password", `Use this link within one hour to choose a new password:\n\n${link}\n`);
    if (!sent) console.error("Password reset email was not sent");
  } else {
    console.info("Password reset link (mail is not configured):", link);
  }
  return Response.json({
    ...generic,
    mailConfigured: mailConfigured(),
  });
}
