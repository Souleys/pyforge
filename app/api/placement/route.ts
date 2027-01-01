import { isResponse, requireApiUser } from "@/lib/auth";
import { dbUpdate, eq } from "@/lib/db";
import { getState } from "@/lib/progress";

const QUESTIONS = [
  { id: "p1", answer: "1" },
  { id: "p2", answer: "0" },
  { id: "p3", answer: "2" },
  { id: "p4", answer: "1" },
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
  const answers = (body.answers && typeof body.answers === "object" ? body.answers : {}) as Record<string, string>;
  const score = QUESTIONS.filter((q) => String(answers[q.id] ?? "") === q.answer).length;
  const level = score >= 4 ? 4 : score >= 3 ? 3 : score >= 2 ? 2 : 1;
  await dbUpdate("users", [eq("id", user.id)], { placement_level: level, onboarding_done: 1 });
  return Response.json({ ok: true, score, total: QUESTIONS.length, placementLevel: level, state: await getState(user.id) });
}
