import { isResponse, requireApiUser } from "@/lib/auth";
import { getState, recordLessonEvent, type LessonEvent } from "@/lib/progress";

export const maxDuration = 60;

const ALLOWED = new Set([
  "explain_viewed",
  "example_viewed",
  "explain_again",
  "solution_viewed",
  "guided_result",
  "independent_result",
  "quiz_result",
]);

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const type = String(body.type ?? "");
  if (!ALLOWED.has(type)) return Response.json({ error: "Unknown event type." }, { status: 400 });
  try {
    const result = await recordLessonEvent(user.id, id, body as unknown as LessonEvent);
    if (!result.ok) return Response.json({ error: result.message ?? "Could not record the event." }, { status: 400 });
    return Response.json({ result, state: await getState(user.id) });
  } catch (err) {
    console.error("lesson event error", err);
    return Response.json({ error: "Could not save your progress. Try again." }, { status: 500 });
  }
}
