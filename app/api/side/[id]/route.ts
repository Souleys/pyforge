import { isResponse, requireApiUser } from "@/lib/auth";
import { recordSideResult } from "@/lib/actions";
import { getState } from "@/lib/progress";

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
    const result = await recordSideResult(user.id, id, body);
    if (!result.ok) return Response.json({ error: result.error ?? "Could not save the result." }, { status: 400 });
    return Response.json({ result, state: await getState(user.id) });
  } catch (err) {
    console.error("side quest error", err);
    return Response.json({ error: "Could not save your side quest result. Try again." }, { status: 500 });
  }
}
