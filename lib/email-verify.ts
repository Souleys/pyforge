import { createHash, randomBytes } from "node:crypto";
import { dbInsert, dbRemove, dbUpdate, eq, nowMs } from "./db";
import { appOrigin, mailConfigured, sendMail } from "./mail";

export async function issueVerification(userId: string, email: string, req: Request): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  await dbRemove("email_verifications", [eq("user_id", userId)]);
  await dbInsert("email_verifications", {
    token_hash: tokenHash,
    user_id: userId,
    expires_at: nowMs() + 48 * 60 * 60 * 1000,
    created_at: nowMs(),
  });
  const link = `${appOrigin(req)}/verify-email?token=${token}`;
  const text = `Confirm your PyForge email within 48 hours:\n\n${link}\n`;
  if (mailConfigured()) {
    const sent = await sendMail(email, "Confirm your PyForge email", text);
    if (!sent) console.error("Verification email was not sent");
  } else {
    console.info("Email verification link (mail is not configured):", link);
  }
}

export async function consumeVerification(token: string): Promise<boolean> {
  const { dbGet } = await import("./db");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const row = await dbGet<{ user_id: string; expires_at: number; used_at: number | null }>("email_verifications", [eq("token_hash", tokenHash)]);
  if (!row || Number(row.expires_at) < nowMs() || row.used_at) return false;
  await dbUpdate("users", [eq("id", row.user_id)], { email_verified: 1 });
  await dbUpdate("email_verifications", [eq("token_hash", tokenHash)], { used_at: nowMs() });
  return true;
}
