import { isResponse, requireApiUser } from "@/lib/auth";
import { dbGet, dbUpsert, eq, nowMs, parseJson } from "@/lib/db";
import { PROJECT_MAP } from "@/lib/curriculum";
import { checksFor, starterFiles } from "@/lib/project-checks";
import { gradeProjectFiles } from "@/lib/grade-python";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Row = Record<string, unknown>;

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  if (!PROJECT_MAP[id]) return Response.json({ error: "Project not found." }, { status: 404 });
  const row = await dbGet<Row>("project_workspaces", [eq("user_id", user.id), eq("project_id", id)]);
  const files = row ? parseJson<Record<string, string>>(String(row.files_json ?? "{}"), {}) : starterFiles(id);
  return Response.json({
    files: Object.keys(files).length ? files : starterFiles(id),
    lastCheck: row ? parseJson(String(row.last_check_json ?? "{}"), {}) : {},
    checksPassed: Number(row?.checks_passed ?? 0) === 1,
  });
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  if (!PROJECT_MAP[id]) return Response.json({ error: "Project not found." }, { status: 404 });
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const files = body.files && typeof body.files === "object" ? (body.files as Record<string, string>) : starterFiles(id);
  let results: { id: string; title: string; passed: boolean; message: string }[] = [];
  let passed = false;
  if (body.check) {
    results = await gradeProjectFiles(files, checksFor(id));
    passed = results.length > 0 && results.every((r) => r.passed);
  }
  await dbUpsert(
    "project_workspaces",
    {
      user_id: user.id,
      project_id: id,
      files_json: JSON.stringify(files).slice(0, 100000),
      last_check_json: JSON.stringify(results).slice(0, 20000),
      checks_passed: passed ? 1 : 0,
      updated_at: nowMs(),
    },
    ["user_id", "project_id"]
  );
  return Response.json({
    ok: true,
    results,
    passed,
    message: body.check ? (passed ? "All automated checks passed." : "Some checks still fail. Read each message and try again.") : "Workspace saved.",
  });
}
