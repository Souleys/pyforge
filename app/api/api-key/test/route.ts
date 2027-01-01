import { isResponse, requireApiUser } from "@/lib/auth";
import { aiConfig, testProviderKey } from "@/lib/ai";

export const dynamic = "force-dynamic";

/** One tiny real request with the saved key (or server key) and a short timeout. */
export async function POST() {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  if (!(await aiConfig(user.id)).configured) {
    return Response.json({ ok: false, status: null, reason: "no key", detail: "No API key is saved.", error: "No API key is saved." }, { status: 400 });
  }
  try {
    const result = await testProviderKey(user.id);
    return Response.json(result);
  } catch (err) {
    console.error("api key test error");
    return Response.json({ ok: false, status: null, reason: "network error", detail: "The test could not be completed. Try again." }, { status: 500 });
  }
}
