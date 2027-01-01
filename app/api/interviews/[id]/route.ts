import { isResponse, requireApiUser } from "@/lib/auth";
import { finishInterview, getInterview, saveInterviewAnswer } from "@/lib/interviews";
import { getState } from "@/lib/progress";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const interview = await getInterview(user.id, id);
  if (!interview) return Response.json({ error: "Interview not found." }, { status: 404 });
  return Response.json({ interview });
}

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
  try {
    if (body.action === "answer") {
      const answer = String(body.answer ?? "").trim();
      if (answer.length < 3) return Response.json({ error: "Write an answer before continuing. Even a short outline is fine." }, { status: 400 });
      const interview = await saveInterviewAnswer(user.id, id, answer);
      if (!interview) return Response.json({ error: "Interview not found." }, { status: 404 });
      return Response.json({ ok: true, interview });
    }
    if (body.action === "finish") {
      const result = await finishInterview(user.id, id);
      if (!result.ok) return Response.json({ error: result.error ?? "Could not finish the interview." }, { status: 400 });
      return Response.json({ ok: true, interview: result.interview, xpAwarded: result.xpAwarded, newAchievements: result.newAchievements, state: await getState(user.id) });
    }
    return Response.json({ error: "Unknown action." }, { status: 400 });
  } catch (err) {
    console.error("interview action error", err);
    return Response.json({ error: "Could not save the interview. Try again." }, { status: 500 });
  }
}
