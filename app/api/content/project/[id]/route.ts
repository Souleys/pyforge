import { isResponse, requireApiUser } from "@/lib/auth";
import { PROJECT_MAP } from "@/lib/curriculum";
import { projectChecksPublic } from "@/lib/project-checks";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const project = PROJECT_MAP[id];
  if (!project) return Response.json({ error: "Project not found." }, { status: 404 });
  return Response.json({ project, checks: projectChecksPublic(id) });
}
