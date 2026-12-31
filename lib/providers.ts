// Shared AI provider definitions. Pure helpers used by both server and client code.

export type AiProvider = "openai" | "google";

export const AI_PROVIDERS: AiProvider[] = ["openai", "google"];

export function isAiProvider(value: unknown): value is AiProvider {
  return value === "openai" || value === "google";
}

export function providerLabel(provider: AiProvider): string {
  return provider === "google" ? "Google AI Studio (Gemini)" : "OpenAI compatible";
}

/**
 * Google AI Studio keys start with "AIza" (classic format) or "AQ." (newer format).
 * Other keys are treated as OpenAI-compatible. The user can change this by hand.
 */
export function detectProvider(key: string): AiProvider {
  const k = String(key ?? "").trim();
  if (k.startsWith("AIza") || k.startsWith("AQ.")) return "google";
  return "openai";
}

export const DEFAULT_OPENAI_MODEL = "gpt-4o-mini";

// Two different Google models do two different jobs:
// - TEXT model (AI tutor, interview scoring): gemini-3.5-flash-lite
// - SPEECH model (read aloud): gemini-3.8-flash-tts (a text-to-speech model)
// Checked with the saved Google key on 2026-12-31:
// - gemini-3.5-flash-lite with responseModalities ["AUDIO"] returns HTTP 200 but
//   only text (no audio), so it must NOT be used for speech.
// - TTS models the key could call: gemini-2.5-flash-preview-tts (429 quota),
//   gemini-2.5-pro-preview-tts (429 quota), gemini-3.1-flash-tts-preview (works),
//   gemini-3.8-flash-lite-tts (works), gemini-3.8-flash-tts (works, newest).
export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
export const DEFAULT_GEMINI_TTS_MODEL = "gemini-3.8-flash-tts";

// ------------------------------------------------------------------ Gemini natural voices

export type GeminiVoiceId = "kore" | "puck" | "charon" | "aoede";

export const GEMINI_VOICES: { id: GeminiVoiceId; name: string; apiName: string }[] = [
  { id: "kore", name: "Kore", apiName: "Kore" },
  { id: "puck", name: "Puck", apiName: "Puck" },
  { id: "charon", name: "Charon", apiName: "Charon" },
  { id: "aoede", name: "Aoede", apiName: "Aoede" },
];

export const GEMINI_VOICE_PREFIX = "gemini:";

export function geminiVoiceValue(id: GeminiVoiceId): string {
  return `${GEMINI_VOICE_PREFIX}${id}`;
}

/** Returns the Gemini voice id for a saved read-aloud voice value, or null for a browser voice. */
export function parseGeminiVoice(value: string | null | undefined): GeminiVoiceId | null {
  const v = String(value ?? "");
  if (!v.startsWith(GEMINI_VOICE_PREFIX)) return null;
  const id = v.slice(GEMINI_VOICE_PREFIX.length).toLowerCase();
  return GEMINI_VOICES.some((x) => x.id === id) ? (id as GeminiVoiceId) : null;
}

/** The voice name the Gemini API expects (for example "Kore"). */
export function geminiVoiceApiName(value: string | null | undefined): string | null {
  const id = parseGeminiVoice(value);
  return id ? GEMINI_VOICES.find((x) => x.id === id)?.apiName ?? null : null;
}

export function geminiVoiceDisplayName(value: string | null | undefined): string | null {
  const id = parseGeminiVoice(value);
  if (!id) return null;
  const name = GEMINI_VOICES.find((x) => x.id === id)?.name ?? id;
  return `Google Gemini voice (natural) — ${name}`;
}
