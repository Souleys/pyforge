import { getSessionUser, unauthorized } from "@/lib/auth";
import { getState } from "@/lib/progress";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  try {
    return Response.json(await getState(user.id));
  } catch (err) {
    console.error("state error", err);
    return Response.json({ error: "Could not load your progress. Please refresh the page." }, { status: 500 });
  }
}
