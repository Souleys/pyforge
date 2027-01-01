import { isResponse, requireApiUser } from "@/lib/auth";
import { SIDE_MAP } from "@/lib/curriculum";
import { toPublicExercise } from "@/lib/public-content";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const side = SIDE_MAP[id];
  if (!side) return Response.json({ error: "Side quest not found." }, { status: 404 });
  return Response.json({
    side: {
      id: side.id,
      title: side.title,
      tagline: side.tagline,
      relatedLesson: side.relatedLesson,
      challenge: toPublicExercise(side.challenge),
    },
  });
}
