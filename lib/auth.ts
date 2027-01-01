import { cookies } from "next/headers";
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { getDb, nowMs } from "./db";

export const SESSION_COOKIE = "pyforge_session";
const SESSION_DAYS = 30;

export type UserRow = {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  created_at: number;
};

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const key = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${key}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(":");
  if (!salt || !key) return false;
  const expected = Buffer.from(key, "hex");
  const given = scryptSync(password, salt, expected.length);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function createUser(email: string, name: string, password: string) {
  const db = getDb();
  const id = randomUUID();
  const normalized = email.trim().toLowerCase();
  const now = nowMs();
  db.prepare(
    "INSERT INTO users (id, email, name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(id, normalized, name.trim(), hashPassword(password), now);
  db.prepare("INSERT INTO preferences (user_id) VALUES (?)").run(id);
  return db.prepare("SELECT * FROM users WHERE id = ?").get(id) as UserRow;
}

export function findUserByEmail(email: string): UserRow | undefined {
  return getDb()
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email.trim().toLowerCase()) as UserRow | undefined;
}

export function createSession(userId: string): string {
  const token = randomBytes(32).toString("hex");
  const now = nowMs();
  getDb()
    .prepare("INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)")
    .run(token, userId, now + SESSION_DAYS * 86400000, now);
  const store = getDb();
  store.prepare("DELETE FROM sessions WHERE expires_at < ?").run(now);
  return token;
}

export async function setSessionCookie(token: string) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.ALLOW_INSECURE_COOKIE !== "1",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function clearSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    getDb().prepare("DELETE FROM sessions WHERE token = ?").run(token);
  }
  jar.delete(SESSION_COOKIE);
}

export async function getSessionUser(): Promise<UserRow | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = getDb();
  const session = db.prepare("SELECT user_id, expires_at FROM sessions WHERE token = ?").get(token) as
    | { user_id: string; expires_at: number }
    | undefined;
  if (!session) return null;
  if (session.expires_at < nowMs()) {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return null;
  }
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(session.user_id) as
    | UserRow
    | undefined;
  return user ?? null;
}

export function unauthorized() {
  return Response.json({ error: "You must be signed in." }, { status: 401 });
}

export async function requireApiUser(): Promise<UserRow | Response> {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  return user;
}

export function isResponse(x: UserRow | Response): x is Response {
  return x instanceof Response;
}

export type ChangePasswordResult = "ok" | "wrong_password" | "not_found";

/**
 * Change a password after checking the current one. On success every session of
 * the user is deleted, so other devices must sign in again. The caller creates a
 * fresh session for the current device.
 */
export function changeUserPassword(userId: string, currentPassword: string, newPassword: string): ChangePasswordResult {
  const db = getDb();
  const row = db.prepare("SELECT password_hash FROM users WHERE id = ?").get(userId) as
    | { password_hash?: string }
    | undefined;
  if (!row?.password_hash) return "not_found";
  if (!verifyPassword(currentPassword, row.password_hash)) return "wrong_password";
  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hashPassword(newPassword), userId);
  db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
  return "ok";
}
