import { isResponse, requireApiUser } from "@/lib/auth";
import { issueVerification } from "@/lib/email-verify";
import { rateLimit, tooManyRequests, waitText } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  if (Number(user.email_verified ?? 1) === 1) return Response.json({ ok: true, message: "This email is already verified." });
  const limit = await rateLimit("verify-resend", user.id, 5, 60 * 60 * 1000);
  if (!limit.allowed) return tooManyRequests(limit, `Too many verification emails. Try again in ${waitText(limit.retryAfterSec)}.`);
  await issueVerification(user.id, user.email, req);
  return Response.json({ ok: true, message: "If mail is configured, a new verification link is on its way." });
}
