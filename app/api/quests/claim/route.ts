import { isResponse, requireApiUser } from "@/lib/auth";
import { claimQuest } from "@/lib/quests";
import { getState } from "@/lib/progress";

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const questId = String(body.questId ?? "");
  if (!questId) return Response.json({ error: "Missing quest id." }, { status: 400 });
  try {
    const result = await claimQuest(user.id, questId);
    if (!result.ok) return Response.json({ error: result.error ?? "Could not claim the quest." }, { status: 400 });
    return Response.json({ result, state: await getState(user.id) });
  } catch (err) {
    console.error("quest claim error", err);
    return Response.json({ error: "Could not claim the quest. Try again." }, { status: 500 });
  }
}
