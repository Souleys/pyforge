import { isResponse, requireApiUser } from "@/lib/auth";
import {
  apiKeyStatus,
  deleteUserApiKey,
  setUserApiKey,
  updateUserApiKeyProvider,
  validateApiKey,
} from "@/lib/api-keys";
import { isAiProvider } from "@/lib/providers";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  return Response.json({ status: await apiKeyStatus(user.id) });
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
  const parsed = validateApiKey(body.apiKey);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });
  // An explicit provider choice wins; otherwise detect it from the key (AIza / AQ. = Google).
  const chosen = isAiProvider(body.provider) ? body.provider : undefined;
  try {
    await setUserApiKey(user.id, parsed.key, chosen);
    return Response.json({ ok: true, status: await apiKeyStatus(user.id), message: "API key saved." });
  } catch (err) {
    console.error("api key save error");
    return Response.json({ error: "Could not save the API key. Try again." }, { status: 500 });
  }
}

/** Change the provider of an already saved key by hand. */
export async function PATCH(req: Request) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  if (!isAiProvider(body.provider)) {
    return Response.json({ error: "Choose OpenAI compatible or Google AI Studio (Gemini)." }, { status: 400 });
  }
  try {
    const updated = await updateUserApiKeyProvider(user.id, body.provider);
    if (!updated) return Response.json({ error: "Save an API key first." }, { status: 400 });
    return Response.json({ ok: true, status: await apiKeyStatus(user.id), message: "Provider updated." });
  } catch (err) {
    console.error("api key provider update error");
    return Response.json({ error: "Could not update the provider. Try again." }, { status: 500 });
  }
}

export async function DELETE() {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  try {
    await deleteUserApiKey(user.id);
    return Response.json({ ok: true, status: await apiKeyStatus(user.id), message: "API key removed." });
  } catch (err) {
    console.error("api key delete error");
    return Response.json({ error: "Could not remove the API key. Try again." }, { status: 500 });
  }
}
