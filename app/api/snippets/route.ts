import { randomUUID } from "node:crypto";
import { isResponse, requireApiUser } from "@/lib/auth";
import { getDb, nowMs } from "@/lib/db";

export const dynamic = "force-dynamic";

type Row = Record<string, unknown>;

export async function GET() {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  const rows = getDb().prepare("SELECT id, title, code, updated_at FROM snippets WHERE user_id = ? ORDER BY updated_at DESC").all(user.id) as Row[];
  return Response.json({ snippets: rows.map((r) => ({ id: String(r.id), title: String(r.title), code: String(r.code), updatedAt: Number(r.updated_at) })) });
}

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const title = String(body.title ?? "").trim().slice(0, 80);
  const code = String(body.code ?? "").slice(0, 20000);
  if (!title) return Response.json({ error: "Give the snippet a title." }, { status: 400 });
  if (!code.trim()) return Response.json({ error: "There is no code to save." }, { status: 400 });
  const db = getDb();
  const id = String(body.id ?? "").trim();
  const now = nowMs();
  if (id) {
    const existing = db.prepare("SELECT id FROM snippets WHERE id = ? AND user_id = ?").get(id, user.id) as Row | undefined;
    if (existing) {
      db.prepare("UPDATE snippets SET title = ?, code = ?, updated_at = ? WHERE id = ? AND user_id = ?").run(title, code, now, id, user.id);
      return Response.json({ ok: true, snippet: { id, title, code, updatedAt: now } });
    }
  }
  const count = Number((db.prepare("SELECT COUNT(*) AS c FROM snippets WHERE user_id = ?").get(user.id) as Row).c ?? 0);
  if (count >= 50) return Response.json({ error: "You have 50 saved snippets (the limit). Delete one first." }, { status: 400 });
  const newId = randomUUID();
  db.prepare("INSERT INTO snippets (id, user_id, title, code, updated_at) VALUES (?, ?, ?, ?, ?)").run(newId, user.id, title, code, now);
  return Response.json({ ok: true, snippet: { id: newId, title, code, updatedAt: now } });
}

export async function DELETE(req: Request) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!id) return Response.json({ error: "Missing snippet id." }, { status: 400 });
  getDb().prepare("DELETE FROM snippets WHERE id = ? AND user_id = ?").run(id, user.id);
  return Response.json({ ok: true });
}
