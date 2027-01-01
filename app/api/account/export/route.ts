import { isResponse, requireApiUser } from "@/lib/auth";
import { getState } from "@/lib/progress";

export async function GET() {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  const state = await getState(user.id);
  return new Response(JSON.stringify({ exportedAt: new Date().toISOString(), state }, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": "attachment; filename=pyforge-progress.json",
    },
  });
}
