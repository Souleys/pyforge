import { isResponse, requireApiUser } from "@/lib/auth";
import { findExercise, type ExerciseTarget } from "@/lib/exercise-lookup";
import { gradePython, publicTestResults } from "@/lib/grade-python";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Practice check: runs visible tests only. Official grading happens on submit. */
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
  const code = String(body.code ?? "");
  if (!target) return Response.json({ error: "Missing exercise target." }, { status: 400 });
  const exercise = findExercise(target);
  if (!exercise) return Response.json({ error: "Exercise not found." }, { status: 404 });
  const official = Boolean(body.official);
  const visible = exercise.tests.filter((t) => !t.hidden);
  const graded = await gradePython(code, official || visible.length === 0 ? exercise.tests : visible);
  return Response.json({
    ok: graded.ok,
    results: publicTestResults(graded.results),
    error: graded.error,
    fatal: graded.fatal ?? null,
    stdout: graded.stdout,
  });
}
