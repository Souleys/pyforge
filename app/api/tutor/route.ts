import { isResponse, requireApiUser } from "@/lib/auth";
import { aiConfig } from "@/lib/ai";
import { aiModeLabel, getTutorHistory, saveTutorMessages, tutorReply, type TutorRequest } from "@/lib/tutor";
import { getState } from "@/lib/progress";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  const url = new URL(req.url);
  const lessonId = url.searchParams.get("lessonId");
  const cfg = await aiConfig(user.id);
  return Response.json({
    configured: cfg.configured,
    // Read fresh from the saved key row so the tutor UI never relies on an old value.
    provider: cfg.configured ? cfg.provider : null,
    model: cfg.configured ? cfg.model : null,
    modeLabel: aiModeLabel(cfg),
    history: await getTutorHistory(user.id, lessonId, 24),
  });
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
  const message = String(body.message ?? "").trim();
  if (!message) return Response.json({ error: "Type a question for the tutor." }, { status: 400 });
  if (message.length > 2000) return Response.json({ error: "Message is too long (2000 characters max)." }, { status: 400 });

  const state = await getState(user.id);
  const lessonProgress = body.lessonId ? state.lessons[String(body.lessonId)] : undefined;
  const learner = `Rank: ${state.rank.name}; XP: ${state.xp}; lessons completed: ${state.lessonsCompleted}/${state.totalLessons}; average mastery: ${state.overallProgress}%; current lesson mastery: ${lessonProgress?.mastery ?? 0}%; explanation style preference: ${state.prefs.explanationStyle}; career readiness: ${state.career.readiness}/100.`;

  const tutorReq: TutorRequest = {
    message,
    lessonId: body.lessonId ? String(body.lessonId) : null,
    exerciseKind: body.exerciseKind === "guided" || body.exerciseKind === "independent" || body.exerciseKind === "easier" ? body.exerciseKind : null,
    sideId: body.sideId ? String(body.sideId) : null,
    bossId: body.bossId ? String(body.bossId) : null,
    code: body.code ? String(body.code).slice(0, 4000) : null,
    lastOutput: body.lastOutput ? String(body.lastOutput).slice(0, 2000) : null,
    style: ["simple", "analogy", "step", "technical", "examples"].includes(String(body.style)) ? (body.style as TutorRequest["style"]) : null,
    hintsUsed: Number(body.hintsUsed) || 0,
    history: (await getTutorHistory(user.id, body.lessonId ? String(body.lessonId) : null, 8)).map((h) => ({ role: h.role, content: h.content })),
    learner,
  };

  try {
    const response = await tutorReply(tutorReq, user.id);
    await saveTutorMessages(user.id, tutorReq.lessonId ?? null, message, response.reply, tutorReq.style ?? null);
    return Response.json({ ok: true, ...response });
  } catch (err) {
    console.error("tutor error", err);
    return Response.json({ error: "The tutor could not answer right now. Please try again." }, { status: 500 });
  }
}
