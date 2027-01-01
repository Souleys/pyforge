import { consumeVerification } from "@/lib/email-verify";
import { clientIp, rateLimit, tooManyRequests, waitText } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const limit = await rateLimit("verify-ip", clientIp(req), 20, 15 * 60 * 1000);
  if (!limit.allowed) return tooManyRequests(limit, `Too many attempts. Try again in ${waitText(limit.retryAfterSec)}.`);
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const ok = await consumeVerification(String(body.token ?? ""));
  if (!ok) return Response.json({ error: "This verification link is invalid or has expired." }, { status: 400 });
  return Response.json({ ok: true });
}
