import { isResponse, requireApiUser } from "@/lib/auth";
import { dbUpdate, eq } from "@/lib/db";

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const slug = String(body.slug ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "")
    .slice(0, 40);
  if (slug.length < 3) return Response.json({ error: "Choose a portfolio address with at least 3 letters or numbers." }, { status: 400 });
  await dbUpdate("users", [eq("id", user.id)], { portfolio_slug: slug, portfolio_public: body.public ? 1 : 0 });
  return Response.json({ ok: true, slug, public: Boolean(body.public) });
}
