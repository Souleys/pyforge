import { clearSession, isResponse, requireApiUser, verifyPassword } from "@/lib/auth";
import { dbRemove, eq } from "@/lib/db";

const TABLES = [
  "sessions",
  "preferences",
  "lesson_progress",
  "exercise_attempts",
  "quiz_attempts",
  "xp_events",
  "achievements",
  "project_progress",
  "quests",
  "interviews",
  "career_reports",
  "review_schedule",
  "tutor_messages",
  "snippets",
  "boss_attempts",
  "activity_days",
  "api_keys",
  "password_resets",
  "mistake_reviews",
  "project_workspaces",
  "review_attempts",
];

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  if (!verifyPassword(String(body.password ?? ""), user.password_hash)) {
    return Response.json({ error: "Password is incorrect." }, { status: 400 });
  }
  for (const table of TABLES) {
    const col = table === "sessions" || table === "password_resets" ? "user_id" : table === "users" ? "id" : "user_id";
    await dbRemove(table, [eq(col, user.id)]);
  }
  await dbRemove("users", [eq("id", user.id)]);
  await clearSession();
  return Response.json({ ok: true });
}
