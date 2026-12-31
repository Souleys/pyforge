import { createSession, createUser, findUserByEmail, setSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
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
  if (findUserByEmail(email)) return Response.json({ error: "An account with this email already exists. Sign in instead." }, { status: 409 });
  try {
    const user = createUser(email, name, password);
    const token = createSession(user.id);
    await setSessionCookie(token);
    return Response.json({ ok: true, user: { id: user.id, name: user.name, email: user.email } });
  } catch {
    return Response.json({ error: "Could not create the account. Please try again." }, { status: 500 });
  }
}
