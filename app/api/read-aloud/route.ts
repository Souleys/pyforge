import { isResponse, requireApiUser } from "@/lib/auth";
import { aiConfig } from "@/lib/ai";
import { geminiTtsModel } from "@/lib/api-keys";
import { parseGeminiVoice } from "@/lib/providers";
import { synthesizeGeminiSpeech } from "@/lib/tts";

export const dynamic = "force-dynamic";

const MAX_TEXT_LENGTH = 6000;

/** Natural speech from Gemini text-to-speech, returned as playable WAV audio. */
export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const rawVoice = String(body.voice ?? "").trim().toLowerCase();
  const voiceId = parseGeminiVoice(rawVoice) ?? parseGeminiVoice(`gemini:${rawVoice}`);
  if (!voiceId) return Response.json({ error: "Unknown Google voice." }, { status: 400 });
  const text = String(body.text ?? "").replace(/\s+/g, " ").trim();
  if (!text) return Response.json({ error: "There is no text to read." }, { status: 400 });
  if (text.length > MAX_TEXT_LENGTH) {
    return Response.json({ error: "This text is too long for one speech request." }, { status: 413 });
  }
  const cfg = await aiConfig(user.id);
  if (!cfg.configured || cfg.provider !== "google") {
    return Response.json({ error: "No Google AI Studio (Gemini) key is saved." }, { status: 400 });
  }
  try {
    const result = await synthesizeGeminiSpeech(text, voiceId, {
      key: cfg.key,
      baseUrl: cfg.baseUrl,
      model: geminiTtsModel(),
    });
    if (!result.ok) {
      const statusText = result.status ? ` (HTTP ${result.status})` : "";
      const message = `${result.reason}${statusText}: ${result.detail}`.slice(0, 240);
      return Response.json({ error: message, reason: result.reason, providerStatus: result.status }, { status: 502 });
    }
    return new Response(result.audio as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": result.mime,
        "Content-Length": String(result.audio.byteLength),
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (err) {
    console.error("read aloud error");
    return Response.json({ error: "network error: the speech service could not be reached." }, { status: 500 });
  }
}
