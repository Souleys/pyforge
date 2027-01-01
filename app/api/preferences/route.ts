import { isResponse, requireApiUser } from "@/lib/auth";
import { getPreferences, getState, updatePreferences } from "@/lib/progress";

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
    const prefs = await updatePreferences(user.id, body);
    return Response.json({ ok: true, prefs, state: await getState(user.id) });
  } catch (err) {
    console.error("preferences error", err);
    return Response.json({ error: "Could not save your preferences." }, { status: 500 });
  }
}

export async function GET() {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  return Response.json({ prefs: await getPreferences(user.id) });
}
