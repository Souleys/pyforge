import { cookies } from "next/headers";
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { dbGet, dbInsert, dbRemove, dbUpdate, eq, lt, nowMs } from "./db";

export const SESSION_COOKIE = "pyforge_session";
const SESSION_DAYS = 30;

export type UserRow = {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  created_at: number;
  portfolio_slug?: string;
  portfolio_public?: number;
  placement_level?: number;
  onboarding_done?: number;
  email_verified?: number;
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

export async function createUser(email: string, name: string, password: string): Promise<UserRow> {
  const id = randomUUID();
  const normalized = email.trim().toLowerCase();
  const now = nowMs();
  await dbInsert("users", {
    id,
    email: normalized,
    name: name.trim(),
    password_hash: hashPassword(password),
    created_at: now,
    email_verified: 0,
  });
  await dbInsert("preferences", { user_id: id });
  const user = await dbGet<UserRow>("users", [eq("id", id)]);
  if (!user) throw new Error("Could not create the user.");
  return user;
}

export async function findUserByEmail(email: string): Promise<UserRow | undefined> {
  return dbGet<UserRow>("users", [eq("email", email.trim().toLowerCase())]);
}

export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const now = nowMs();
  await dbInsert("sessions", {
    token,
    user_id: userId,
    expires_at: now + SESSION_DAYS * 86400000,
    created_at: now,
  });
  await dbRemove("sessions", [lt("expires_at", now)]);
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
    await dbRemove("sessions", [eq("token", token)]);
  }
  jar.delete(SESSION_COOKIE);
}

export async function getSessionUser(): Promise<UserRow | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await dbGet<{ user_id: string; expires_at: number }>("sessions", [eq("token", token)]);
  if (!session) return null;
  if (Number(session.expires_at) < nowMs()) {
    await dbRemove("sessions", [eq("token", token)]);
    return null;
  }
  const user = await dbGet<UserRow>("users", [eq("id", session.user_id)]);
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
export async function changeUserPassword(userId: string, currentPassword: string, newPassword: string): Promise<ChangePasswordResult> {
  const row = await dbGet<{ password_hash?: string }>("users", [eq("id", userId)]);
  if (!row?.password_hash) return "not_found";
  if (!verifyPassword(currentPassword, row.password_hash)) return "wrong_password";
  await dbUpdate("users", [eq("id", userId)], { password_hash: hashPassword(newPassword) });
  await dbRemove("sessions", [eq("user_id", userId)]);
  return "ok";
}
