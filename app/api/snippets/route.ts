import { randomUUID } from "node:crypto";
import { isResponse, requireApiUser } from "@/lib/auth";
import { dbAll, dbCount, dbGet, dbInsert, dbRemove, dbUpdate, eq, nowMs } from "@/lib/db";

export const dynamic = "force-dynamic";

type Row = Record<string, unknown>;

export async function GET() {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  const rows = await dbAll<Row>("snippets", [eq("user_id", user.id)], {
    columns: ["id", "title", "code", "updated_at"],
    order: [{ col: "updated_at", asc: false }],
  });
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
  const id = String(body.id ?? "").trim();
  const now = nowMs();
  if (id) {
    const existing = await dbGet<Row>("snippets", [eq("id", id), eq("user_id", user.id)], { columns: ["id"] });
    if (existing) {
      await dbUpdate("snippets", [eq("id", id), eq("user_id", user.id)], { title, code, updated_at: now });
      return Response.json({ ok: true, snippet: { id, title, code, updatedAt: now } });
    }
  }
  const count = await dbCount("snippets", [eq("user_id", user.id)]);
  if (count >= 50) return Response.json({ error: "You have 50 saved snippets (the limit). Delete one first." }, { status: 400 });
  const newId = randomUUID();
  await dbInsert("snippets", { id: newId, user_id: user.id, title, code, updated_at: now });
  return Response.json({ ok: true, snippet: { id: newId, title, code, updatedAt: now } });
}

export async function DELETE(req: Request) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!id) return Response.json({ error: "Missing snippet id." }, { status: 400 });
  await dbRemove("snippets", [eq("id", id), eq("user_id", user.id)]);
  return Response.json({ ok: true });
}
