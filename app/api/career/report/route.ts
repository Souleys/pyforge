import { isResponse, requireApiUser } from "@/lib/auth";
import { saveCareerReport } from "@/lib/actions";
import { getState } from "@/lib/progress";

export async function POST() {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  try {
    const saved = saveCareerReport(user.id);
    return Response.json({ ok: true, report: saved.report, createdAt: saved.createdAt, state: getState(user.id) });
  } catch (err) {
    console.error("career report error", err);
    return Response.json({ error: "Could not generate the report. Try again." }, { status: 500 });
  }
}
