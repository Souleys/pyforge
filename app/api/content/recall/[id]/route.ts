import { isResponse, requireApiUser } from "@/lib/auth";
import { publicRecall } from "@/lib/curriculum/recall";
import { getState } from "@/lib/progress";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const state = await getState(user.id);
  if (!state.lessons[id]?.completed) return Response.json({ error: "Complete the lesson before reviewing it." }, { status: 403 });
  const recall = publicRecall(id);
  if (!recall) return Response.json({ error: "Review not found." }, { status: 404 });
  return Response.json({ recall, title: state.reviewSchedule.find((r) => r.lessonId === id)?.title ?? id });
}
