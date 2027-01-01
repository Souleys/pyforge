import { dbAll, dbGet, dbInsert, dbUpdate, eq, nowMs } from "./db";

type Row = Record<string, unknown>;

export async function recordMistakes(
  userId: string,
  lessonId: string,
  kind: "quiz" | "exercise" | "recall",
  itemId: string,
  prompt: string
): Promise<void> {
  const id = `${userId}:${kind}:${itemId}`;
  const existing = await dbGet<Row>("mistake_reviews", [eq("id", id)]);
  const due = nowMs() + 86400000;
  if (existing) {
    await dbUpdate("mistake_reviews", [eq("id", id)], { due_at: due, resolved: 0, prompt: prompt.slice(0, 500) });
    return;
  }
  await dbInsert("mistake_reviews", {
    id,
    user_id: userId,
    lesson_id: lessonId,
    kind,
    item_id: itemId,
    prompt: prompt.slice(0, 500),
    due_at: due,
    reps: 0,
    resolved: 0,
    created_at: nowMs(),
  });
}

export async function resolveMistake(userId: string, kind: string, itemId: string): Promise<void> {
  const id = `${userId}:${kind}:${itemId}`;
  const existing = await dbGet<Row>("mistake_reviews", [eq("id", id)]);
  if (!existing) return;
  await dbUpdate("mistake_reviews", [eq("id", id)], {
    resolved: 1,
    reps: Number(existing.reps ?? 0) + 1,
    due_at: nowMs() + 3 * 86400000,
  });
}

export async function dueMistakes(userId: string) {
  const rows = await dbAll<Row>("mistake_reviews", [eq("user_id", userId), eq("resolved", 0)], {
    order: [{ col: "due_at", asc: true }],
  });
  const now = nowMs();
  return rows
    .filter((r) => Number(r.due_at ?? 0) <= now)
    .map((r) => ({
      id: String(r.id),
      lessonId: String(r.lesson_id),
      kind: String(r.kind),
      itemId: String(r.item_id),
      prompt: String(r.prompt ?? ""),
      dueAt: Number(r.due_at ?? 0),
    }));
}
