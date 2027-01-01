import { isResponse, requireApiUser } from "@/lib/auth";
import { aiConfig } from "@/lib/ai";
import { INTERVIEW_ROLES } from "@/lib/curriculum";
import { listInterviews, startInterview } from "@/lib/interviews";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  return Response.json({ interviews: await listInterviews(user.id), roles: INTERVIEW_ROLES, aiConfigured: (await aiConfig(user.id)).configured });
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
  try {
    const interview = await startInterview(user.id, String(body.role ?? ""));
    return Response.json({ ok: true, interview, aiConfigured: (await aiConfig(user.id)).configured });
  } catch (err) {
    console.error("interview start error", err);
    return Response.json({ error: "Could not start the interview. Try again." }, { status: 500 });
  }
}
