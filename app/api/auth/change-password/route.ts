import { changeUserPassword, createSession, isResponse, requireApiUser, setSessionCookie } from "@/lib/auth";
import { rateLimit, resetRateLimit, tooManyRequests, waitText } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const CHANGE_LIMIT = 5;
const CHANGE_WINDOW_MS = 15 * 60 * 1000;

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;

  const limit = await rateLimit("change-password", user.id, CHANGE_LIMIT, CHANGE_WINDOW_MS);
  if (!limit.allowed) {
    return tooManyRequests(limit, `Too many password attempts. Try again in ${waitText(limit.retryAfterSec)}.`);
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const currentPassword = String(body.currentPassword ?? "");
  const newPassword = String(body.newPassword ?? "");
  if (!currentPassword) return Response.json({ error: "Enter your current password." }, { status: 400 });
  if (newPassword.length < 8) return Response.json({ error: "New password must be at least 8 characters." }, { status: 400 });
  if (newPassword.length > 200) return Response.json({ error: "New password is too long." }, { status: 400 });
  if (newPassword === currentPassword) {
    return Response.json({ error: "Choose a new password that is different from your current one." }, { status: 400 });
  }

  const result = await changeUserPassword(user.id, currentPassword, newPassword);
  if (result === "wrong_password") {
    return Response.json({ error: "Your current password is incorrect." }, { status: 400 });
  }
  if (result === "not_found") {
    return Response.json({ error: "Your account could not be found." }, { status: 400 });
  }

  // All old sessions are gone. Give this device a fresh session token.
  await resetRateLimit("change-password", user.id);
  const token = await createSession(user.id);
  await setSessionCookie(token);
  return Response.json({ ok: true, message: "Password changed. Other devices are signed out." });
}
