import { createSession, findUserByEmail, setSessionCookie, verifyPassword } from "@/lib/auth";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  if (!email || !password) return Response.json({ error: "Email and password are required." }, { status: 400 });
  const user = findUserByEmail(email);
  if (!user || !verifyPassword(password, user.password_hash)) {
    return Response.json({ error: "Email or password is incorrect." }, { status: 401 });
  }
  const token = createSession(user.id);
  await setSessionCookie(token);
  return Response.json({ ok: true, user: { id: user.id, name: user.name, email: user.email } });
}
