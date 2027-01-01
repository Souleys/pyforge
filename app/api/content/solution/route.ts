import { isResponse, requireApiUser } from "@/lib/auth";
import { solutionFor, type ExerciseTarget } from "@/lib/exercise-lookup";
import { recordLessonEvent } from "@/lib/progress";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const target = body.target as ExerciseTarget | undefined;
  if (!target || typeof target !== "object") return Response.json({ error: "Missing exercise target." }, { status: 400 });
  const solution = solutionFor(target);
  if (!solution) return Response.json({ error: "Solution not found." }, { status: 404 });
  if (target.scope === "lesson" && (target.kind === "guided" || target.kind === "independent")) {
    await recordLessonEvent(user.id, target.lessonId, { type: "solution_viewed", kind: target.kind });
  }
  return Response.json({ solution });
}
