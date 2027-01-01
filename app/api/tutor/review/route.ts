import { isResponse, requireApiUser } from "@/lib/auth";
import { getUserApiKeyRecord } from "@/lib/api-keys";
import { chatComplete } from "@/lib/ai";

export const maxDuration = 60;

/** Style review uses only the learner's own saved key, never a server key. */
export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  const rec = await getUserApiKeyRecord(user.id);
  if (!rec) return Response.json({ error: "Save your own AI key in Profile to request a code review." }, { status: 400 });
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const code = String(body.code ?? "").slice(0, 8000);
  if (!code.trim()) return Response.json({ error: "Paste the solution to review." }, { status: 400 });
  try {
    const reply = await chatComplete(
      [
        { role: "system", content: "Review this Python solution for style, naming, and a simpler alternative. Do not invent bugs. Keep it short." },
        { role: "user", content: code },
      ],
      { userId: user.id }
    );
    return Response.json({ ok: true, reply });
  } catch {
    return Response.json({ error: "The review could not be completed with the saved key." }, { status: 502 });
  }
}
