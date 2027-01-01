// AI client for two provider types:
//   - "openai": any OpenAI-compatible /chat/completions endpoint (Bearer token)
//   - "google": Google AI Studio (Gemini) /v1beta/models/<model>:generateContent (x-goog-api-key header)
// A user can save their own key and provider in Profile (table api_keys) and the
// user key takes priority over the server-wide AI_API_KEY / OPENAI_API_KEY variable.
// Without any key every feature still works through the built-in offline logic.
import {
  aiBaseUrl,
  aiModel,
  envApiKeyRecord,
  geminiBaseUrl,
  geminiModel,
  getUserApiKeyRecord,
} from "./api-keys";
import { providerLabel, type AiProvider } from "./providers";

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export type AiConfig = {
  configured: boolean;
  provider: AiProvider;
  baseUrl: string;
  model: string;
  key: string;
  source: "user" | "env" | null;
};

export async function aiConfig(userId?: string | null): Promise<AiConfig> {
  const userRec = await getUserApiKeyRecord(userId);
  const envRec = envApiKeyRecord();
  const rec = userRec ?? envRec;
  const provider: AiProvider = rec?.provider ?? "openai";
  return {
    configured: Boolean(rec),
    provider,
    baseUrl: provider === "google" ? geminiBaseUrl() : aiBaseUrl(),
    model: provider === "google" ? geminiModel() : aiModel(),
    key: rec?.key ?? "",
    source: userRec ? "user" : envRec ? "env" : null,
  };
}

// ------------------------------------------------------------------ Error helpers

/** Trim a provider message and remove the key if it ever appears in the text. */
export function sanitizeErrorMessage(text: string, key: string, maxLen = 180): string {
  let t = String(text ?? "");
  if (key) t = t.split(key).join("***");
  t = t.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  if (t.length > maxLen) t = `${t.slice(0, Math.max(0, maxLen - 1)).trimEnd()}…`;
  return t;
}

/** Pull the human message out of an OpenAI or Gemini error body. */
export function extractProviderError(bodyText: string): string {
  const raw = String(bodyText ?? "");
  try {
    const data = JSON.parse(raw) as Record<string, unknown>;
    const err = data?.error as unknown;
    if (typeof err === "string" && err.trim()) return err.trim();
    if (err && typeof err === "object") {
      const msg = (err as Record<string, unknown>).message;
      if (typeof msg === "string" && msg.trim()) return msg.trim();
    }
    if (typeof data?.message === "string" && data.message.trim()) return data.message.trim();
  } catch {
    // Not JSON: fall through to plain text.
  }
  return raw.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

/** Short, clear reason for a failed provider call. */
export function classifyProviderFailure(status: number | null, message: string): string {
  if (status === null) return "network error";
  const low = String(message || "").toLowerCase();
  if (status === 429) {
    return /quota|exceeded your current quota|billing|resource has been exhausted|limit.*0/i.test(low) ? "quota used up" : "rate limit reached";
  }
  if (status === 404) return "model not found";
  if (status === 401 || status === 403) return "invalid key";
  if (status === 400 && /api key|api_key|invalid key|unauthenticated|permission|credential|unauthorized|expired/i.test(low)) return "invalid key";
  if (status === 400) return "request rejected";
  if (status >= 500) return "provider error";
  return "request failed";
}

function isAbortError(err: unknown): boolean {
  return err instanceof Error && (err.name === "AbortError" || /abort/i.test(err.message));
}

/** One retry for transient provider/network failures (5xx or connection errors). */
async function fetchWithOneRetry(url: string, init: RequestInit, signal: AbortSignal): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { ...init, signal });
      if (attempt === 0 && res.status >= 500 && res.status < 600) {
        try {
          await res.body?.cancel();
        } catch {
          // ignore body cancel errors
        }
        await new Promise((resolve) => setTimeout(resolve, 350));
        if (signal.aborted) throw new Error("The request timed out.");
        continue;
      }
      return res;
    } catch (err) {
      if (attempt === 0 && !signal.aborted) {
        await new Promise((resolve) => setTimeout(resolve, 350));
        if (signal.aborted) throw err;
        continue;
      }
      throw err;
    }
  }
}

// ------------------------------------------------------------------ Chat

type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
};

function extractGeminiText(data: unknown): string {
  const d = data as GeminiResponse | null;
  const parts = d?.candidates?.[0]?.content?.parts ?? [];
  return parts
    .map((p) => (typeof p.text === "string" ? p.text : ""))
    .join("")
    .trim();
}

async function openAiChat(
  cfg: AiConfig,
  messages: ChatMessage[],
  options: { maxTokens?: number; temperature?: number },
  signal: AbortSignal
): Promise<string> {
  const res = await fetchWithOneRetry(
    `${cfg.baseUrl}/chat/completions`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.key}` },
      body: JSON.stringify({
        model: cfg.model,
        messages,
        temperature: options.temperature ?? 0.4,
        max_tokens: options.maxTokens ?? 700,
      }),
    },
    signal
  );
  const raw = await res.text().catch(() => "");
  if (!res.ok) {
    const message = sanitizeErrorMessage(extractProviderError(raw), cfg.key, 200);
    throw new Error(`AI request failed (${res.status}): ${message}`);
  }
  let data: { choices?: { message?: { content?: string } }[] };
  try {
    data = JSON.parse(raw) as typeof data;
  } catch {
    throw new Error("AI returned an unexpected response.");
  }
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error("AI returned an empty response.");
  return content;
}

async function geminiChat(
  cfg: AiConfig,
  messages: ChatMessage[],
  options: { maxTokens?: number; temperature?: number },
  signal: AbortSignal
): Promise<string> {
  const system = messages
    .filter((m) => m.role === "system")
    .map((m) => m.content)
    .join("\n\n");
  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }));
  if (contents.length === 0) contents.push({ role: "user", parts: [{ text: "Hello" }] });
  if (contents[0].role === "model") contents.unshift({ role: "user", parts: [{ text: "Continue." }] });
  const body: Record<string, unknown> = {
    contents,
    generationConfig: { temperature: options.temperature ?? 0.4, maxOutputTokens: options.maxTokens ?? 700 },
  };
  if (system) body.systemInstruction = { parts: [{ text: system }] };
  const res = await fetchWithOneRetry(
    `${cfg.baseUrl}/models/${encodeURIComponent(cfg.model)}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": cfg.key },
      body: JSON.stringify(body),
    },
    signal
  );
  const raw = await res.text().catch(() => "");
  if (!res.ok) {
    const message = sanitizeErrorMessage(extractProviderError(raw), cfg.key, 200);
    throw new Error(`AI request failed (${res.status}): ${message}`);
  }
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error("AI returned an unexpected response.");
  }
  const content = extractGeminiText(data);
  if (!content) {
    const d = data as GeminiResponse | null;
    const blocked = d?.promptFeedback?.blockReason;
    const finish = d?.candidates?.[0]?.finishReason;
    throw new Error(
      blocked
        ? `AI blocked the request (${blocked}).`
        : finish
          ? `AI returned no text (finish reason: ${finish}).`
          : "AI returned an empty response."
    );
  }
  return content;
}

export async function chatComplete(
  messages: ChatMessage[],
  options: { maxTokens?: number; temperature?: number; timeoutMs?: number; userId?: string | null } = {}
): Promise<string> {
  const cfg = await aiConfig(options.userId ?? null);
  if (!cfg.configured) throw new Error("AI_NOT_CONFIGURED");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 30000);
  try {
    if (cfg.provider === "google") return await geminiChat(cfg, messages, options, controller.signal);
    return await openAiChat(cfg, messages, options, controller.signal);
  } finally {
    clearTimeout(timeout);
  }
}

// ------------------------------------------------------------------ Test key

export type KeyTestResult = {
  ok: boolean;
  provider: AiProvider;
  providerLabel: string;
  model: string;
  status: number | null;
  reason: string;
  detail: string;
};

/**
 * One tiny real request with the saved key (one word reply) and a short timeout.
 * Never returns or logs the key.
 */
export async function testProviderKey(userId?: string | null, timeoutMs = 7000): Promise<KeyTestResult> {
  const cfg = await aiConfig(userId ?? null);
  const base = { provider: cfg.provider, providerLabel: providerLabel(cfg.provider), model: cfg.model };
  if (!cfg.configured) {
    return { ok: false, ...base, status: null, reason: "no key", detail: "No API key is saved." };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    let res: Response;
    if (cfg.provider === "google") {
      res = await fetch(`${cfg.baseUrl}/models/${encodeURIComponent(cfg.model)}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": cfg.key },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: "Reply with the single word: ok" }] }],
          generationConfig: { maxOutputTokens: 8, temperature: 0 },
        }),
        signal: controller.signal,
      });
    } else {
      res = await fetch(`${cfg.baseUrl}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.key}` },
        body: JSON.stringify({
          model: cfg.model,
          messages: [{ role: "user", content: "Reply with the single word: ok" }],
          max_tokens: 8,
          temperature: 0,
        }),
        signal: controller.signal,
      });
    }
    const raw = await res.text().catch(() => "");
    if (!res.ok) {
      const providerMessage = sanitizeErrorMessage(extractProviderError(raw), cfg.key, 160);
      return {
        ok: false,
        ...base,
        status: res.status,
        reason: classifyProviderFailure(res.status, providerMessage),
        detail: providerMessage || "The provider rejected the request.",
      };
    }
    let reply = "";
    try {
      const data = JSON.parse(raw);
      reply = cfg.provider === "google" ? extractGeminiText(data) : String(data?.choices?.[0]?.message?.content ?? "").trim();
    } catch {
      reply = "";
    }
    if (!reply) {
      return {
        ok: false,
        ...base,
        status: res.status,
        reason: "unexpected reply",
        detail: "The provider answered, but not with text. Check the model name.",
      };
    }
    return { ok: true, ...base, status: res.status, reason: "Key works", detail: sanitizeErrorMessage(reply, cfg.key, 60) };
  } catch (err) {
    const aborted = isAbortError(err);
    return {
      ok: false,
      ...base,
      status: null,
      reason: aborted ? "timeout" : "network error",
      detail: aborted
        ? `The provider did not answer within ${Math.max(1, Math.round(timeoutMs / 1000))} seconds.`
        : "Could not reach the provider. Check your internet connection.",
    };
  } finally {
    clearTimeout(timer);
  }
}

// ------------------------------------------------------------------ JSON helper

/** Parse the first JSON object found in a model reply (tolerates code fences and prose). */
export function extractJson<T>(text: string): T | null {
  const cleaned = text.replace(/```(?:json)?/gi, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}
