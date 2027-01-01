import { createSession, createUser, findUserByEmail, setSessionCookie } from "@/lib/auth";
import { issueVerification } from "@/lib/email-verify";
import { clientIp, rateLimit, tooManyRequests, waitText } from "@/lib/rate-limit";

const REGISTER_IP_LIMIT = 10;
const REGISTER_WINDOW_MS = 60 * 60 * 1000;

export async function POST(req: Request) {
  const ip = clientIp(req);
  const limit = await rateLimit("register-ip", ip, REGISTER_IP_LIMIT, REGISTER_WINDOW_MS);
  if (!limit.allowed) {
    return tooManyRequests(limit, `Too many accounts created from this network. Try again in ${waitText(limit.retryAfterSec)}.`);
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  if (name.length < 2) return Response.json({ error: "Please enter your name (at least 2 characters)." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (password.length < 8) return Response.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  if (await findUserByEmail(email)) return Response.json({ error: "An account with this email already exists. Sign in instead." }, { status: 409 });
  try {
    const user = await createUser(email, name, password);
    await issueVerification(user.id, user.email, req);
    const token = await createSession(user.id);
    await setSessionCookie(token);
    return Response.json({ ok: true, user: { id: user.id, name: user.name, email: user.email }, emailVerified: false });
  } catch {
    return Response.json({ error: "Could not create the account. Please try again." }, { status: 500 });
  }
}
