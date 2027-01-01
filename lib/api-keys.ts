// Per-user AI provider keys. Stored encrypted (AES-256-GCM) in the app database
// (table api_keys) and never sent back to the browser in full: the client only
// sees a masked hint.
import { getDb, nowMs } from "./db";
import { decryptApiKey, encryptApiKey, isEncryptedApiKey } from "./key-cipher";
import {
  DEFAULT_GEMINI_MODEL,
  DEFAULT_GEMINI_TTS_MODEL,
  DEFAULT_OPENAI_MODEL,
  detectProvider,
  isAiProvider,
  type AiProvider,
} from "./providers";

export type ApiKeySource = "user" | "env" | null;

export type ApiKeyStatus = {
  configured: boolean;
  source: ApiKeySource;
  /** Masked hint such as "••••••••abcd". Never the full key. */
  hint: string | null;
  userConfigured: boolean;
  provider: AiProvider | null;
  model: string;
};

export type ApiKeyRecord = { key: string; provider: AiProvider };

export function envApiKey(): string {
  return (process.env.AI_API_KEY || process.env.OPENAI_API_KEY || "").trim();
}

export function aiBaseUrl(): string {
  return (process.env.AI_BASE_URL || "https://api.openai.com/v1").trim().replace(/\/+$/, "");
}

export function aiModel(): string {
  return (process.env.AI_MODEL || DEFAULT_OPENAI_MODEL).trim();
}

export function geminiBaseUrl(): string {
  return (process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta").trim().replace(/\/+$/, "");
}

export function geminiModel(): string {
  return (process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim();
}

export function geminiTtsModel(): string {
  return (process.env.GEMINI_TTS_MODEL || DEFAULT_GEMINI_TTS_MODEL).trim();
}

export function providerModel(provider: AiProvider | null): string {
  return provider === "google" ? geminiModel() : aiModel();
}

/** Saved key and provider for a user. The stored provider wins; old rows are detected from the key. */
export function getUserApiKeyRecord(userId: string | null | undefined): ApiKeyRecord | null {
  if (!userId) return null;
  const db = getDb();
  const row = db.prepare("SELECT api_key, provider FROM api_keys WHERE user_id = ?").get(userId) as
    | { api_key?: unknown; provider?: unknown }
    | undefined;
  const stored = String(row?.api_key ?? "").trim();
  if (!stored) return null;
  let key: string | null;
  if (isEncryptedApiKey(stored)) {
    key = decryptApiKey(stored);
    if (!key) {
      console.error("Saved API key could not be decrypted. The encryption secret may have changed.");
      return null;
    }
  } else {
    // Legacy plaintext row: keep it working and encrypt it in place.
    key = stored;
    try {
      db.prepare("UPDATE api_keys SET api_key = ? WHERE user_id = ?").run(encryptApiKey(stored), userId);
    } catch {
      console.error("Saved API key could not be encrypted in place.");
    }
  }
  const provider: AiProvider = isAiProvider(row?.provider) ? row!.provider : detectProvider(key);
  return { key, provider };
}

export function getUserApiKey(userId: string | null | undefined): string | null {
  return getUserApiKeyRecord(userId)?.key ?? null;
}

/** Server-wide key (optional). AI_PROVIDER can force the provider; otherwise it is detected from the key. */
export function envApiKeyRecord(): ApiKeyRecord | null {
  const key = envApiKey();
  if (!key) return null;
  const forced = process.env.AI_PROVIDER;
  const provider: AiProvider = isAiProvider(forced) ? forced : detectProvider(key);
  return { key, provider };
}

/** Save a key with its provider. When provider is omitted, it is detected from the key. */
export function setUserApiKey(userId: string, key: string, provider?: AiProvider): AiProvider {
  const chosen: AiProvider = isAiProvider(provider) ? provider : detectProvider(key);
  getDb()
    .prepare(
      "INSERT INTO api_keys (user_id, api_key, provider, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET api_key = excluded.api_key, provider = excluded.provider, updated_at = excluded.updated_at"
    )
    .run(userId, encryptApiKey(key), chosen, nowMs());
  return chosen;
}

/** Change the provider of a saved key by hand. Returns false when no key is saved. */
export function updateUserApiKeyProvider(userId: string, provider: AiProvider): boolean {
  const info = getDb().prepare("UPDATE api_keys SET provider = ?, updated_at = ? WHERE user_id = ?").run(provider, nowMs(), userId);
  return Number(info.changes) > 0;
}

export function deleteUserApiKey(userId: string): void {
  getDb().prepare("DELETE FROM api_keys WHERE user_id = ?").run(userId);
}

export function maskApiKey(key: string): string {
  const tail = key.slice(-4);
  return `••••••••${tail}`;
}

export function validateApiKey(raw: unknown): { ok: true; key: string } | { ok: false; error: string } {
  const key = String(raw ?? "").trim();
  if (!key) return { ok: false, error: "Enter an API key first." };
  if (/\s/.test(key)) return { ok: false, error: "An API key must not contain spaces or line breaks." };
  if (key.length < 8) return { ok: false, error: "That key is too short. Paste the complete key from your provider." };
  if (key.length > 512) return { ok: false, error: "That key is too long. Paste only the key itself." };
  return { ok: true, key };
}

export function apiKeyStatus(userId: string): ApiKeyStatus {
  const userRec = getUserApiKeyRecord(userId);
  if (userRec) {
    return {
      configured: true,
      source: "user",
      hint: maskApiKey(userRec.key),
      userConfigured: true,
      provider: userRec.provider,
      model: providerModel(userRec.provider),
    };
  }
  const envRec = envApiKeyRecord();
  if (envRec) {
    return {
      configured: true,
      source: "env",
      hint: null,
      userConfigured: false,
      provider: envRec.provider,
      model: providerModel(envRec.provider),
    };
  }
  return { configured: false, source: null, hint: null, userConfigured: false, provider: null, model: "" };
}
