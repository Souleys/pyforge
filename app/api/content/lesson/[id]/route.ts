import { isResponse, requireApiUser } from "@/lib/auth";
import { publicLessonById } from "@/lib/public-content";
import { getState } from "@/lib/progress";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const lesson = publicLessonById(id);
  if (!lesson) return Response.json({ error: "Lesson not found." }, { status: 404 });
  const state = await getState(user.id);
  const progress = state.lessons[id];
  if (progress?.status === "locked") {
    return Response.json({ error: "This lesson is locked.", lockReasons: progress.lockReasons }, { status: 403 });
  }
  return Response.json({ lesson });
}
