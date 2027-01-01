import { isResponse, requireApiUser } from "@/lib/auth";
import { getState, submitReview } from "@/lib/progress";

export const maxDuration = 60;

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
    const result = await submitReview(user.id, id, {
      code: typeof body.code === "string" ? body.code : "",
      blanks: body.blanks && typeof body.blanks === "object" ? (body.blanks as Record<string, string>) : {},
    });
    if (!result.ok) return Response.json({ error: result.message ?? "Could not save the review." }, { status: 400 });
    return Response.json({ result, state: await getState(user.id) });
  } catch (err) {
    console.error("review error", err);
    return Response.json({ error: "Could not save your review. Try again." }, { status: 500 });
  }
}
