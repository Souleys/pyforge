import { createSession, findUserByEmail, setSessionCookie, verifyPassword } from "@/lib/auth";
import { clientIp, rateLimit, resetRateLimit, tooManyRequests, waitText } from "@/lib/rate-limit";

// Per IP and per email. Both windows are 15 minutes.
const LOGIN_IP_LIMIT = 20;
const LOGIN_ACCOUNT_LIMIT = 8;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

export async function POST(req: Request) {
  const ip = clientIp(req);
  const byIp = await rateLimit("login-ip", ip, LOGIN_IP_LIMIT, LOGIN_WINDOW_MS);
  if (!byIp.allowed) {
    return tooManyRequests(byIp, `Too many sign-in attempts. Try again in ${waitText(byIp.retryAfterSec)}.`);
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  if (!email || !password) return Response.json({ error: "Email and password are required." }, { status: 400 });

  const byAccount = await rateLimit("login-account", email, LOGIN_ACCOUNT_LIMIT, LOGIN_WINDOW_MS);
  if (!byAccount.allowed) {
    return tooManyRequests(byAccount, `Too many sign-in attempts for this email. Try again in ${waitText(byAccount.retryAfterSec)}.`);
  }

  const user = await findUserByEmail(email);
  if (!user || !verifyPassword(password, user.password_hash)) {
    return Response.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  // A successful sign-in clears the counters for this IP and email.
  await resetRateLimit("login-account", email);
  await resetRateLimit("login-ip", ip);

  const token = await createSession(user.id);
  await setSessionCookie(token);
  return Response.json({ ok: true, user: { id: user.id, name: user.name, email: user.email } });
}
