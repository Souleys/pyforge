// Kokoro-82M read-aloud settings and helpers. Inference runs in the browser;
// nothing here talks to a paid speech API.

import { clampSpeechRate, DEFAULT_SPEECH_RATE, stripForSpeech } from "./speech";
import { splitRichSentences, type RaSentence } from "./readalong";

export const KOKORO_MODEL_ID = "onnx-community/Kokoro-82M-v1.0-ONNX";
/** 8-bit weights: about 92 MB, the smallest Kokoro ONNX file that still sounds clear. */
export const KOKORO_DTYPE = "q8" as const;
export const KOKORO_MODEL_DOWNLOAD_MB = 92;
export const KOKORO_SETTINGS_KEY = "pyforge-kokoro";

export const KOKORO_VOICES = [
  { id: "af_heart", name: "Heart", detail: "American English, female" },
  { id: "af_bella", name: "Bella", detail: "American English, female" },
  { id: "af_nicole", name: "Nicole", detail: "American English, female" },
  { id: "am_michael", name: "Michael", detail: "American English, male" },
  { id: "bf_emma", name: "Emma", detail: "British English, female" },
  { id: "bm_george", name: "George", detail: "British English, male" },
] as const;

export type KokoroVoiceId = (typeof KOKORO_VOICES)[number]["id"];

export type KokoroSettings = {
  voice: KokoroVoiceId;
  rate: number;
  useDeviceVoice: boolean;
  downloadNoticeSeen: boolean;
};

export const DEFAULT_KOKORO_SETTINGS: KokoroSettings = {
  voice: "af_heart",
  rate: DEFAULT_SPEECH_RATE,
  useDeviceVoice: false,
  downloadNoticeSeen: false,
};

export function isKokoroVoiceId(value: unknown): value is KokoroVoiceId {
  return KOKORO_VOICES.some((voice) => voice.id === value);
}

export function kokoroVoiceLabel(id: KokoroVoiceId): string {
  const voice = KOKORO_VOICES.find((item) => item.id === id);
  return voice ? `${voice.name} · ${voice.detail}` : id;
}

export function normalizeKokoroSettings(raw: unknown): KokoroSettings {
  const input = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    voice: isKokoroVoiceId(input.voice) ? input.voice : DEFAULT_KOKORO_SETTINGS.voice,
    rate: clampSpeechRate(input.rate ?? DEFAULT_KOKORO_SETTINGS.rate),
    useDeviceVoice: input.useDeviceVoice === true,
    downloadNoticeSeen: input.downloadNoticeSeen === true,
  };
}

export function readKokoroSettings(): KokoroSettings {
  if (typeof window === "undefined") return { ...DEFAULT_KOKORO_SETTINGS };
  try {
    const raw = window.localStorage.getItem(KOKORO_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_KOKORO_SETTINGS };
    return normalizeKokoroSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_KOKORO_SETTINGS };
  }
}

const settingsListeners = new Set<() => void>();
let cachedSettings: KokoroSettings | null = null;

export function subscribeKokoroSettings(listener: () => void): () => void {
  settingsListeners.add(listener);
  return () => {
    settingsListeners.delete(listener);
  };
}

export function getKokoroSettingsSnapshot(): KokoroSettings {
  if (!cachedSettings) cachedSettings = readKokoroSettings();
  return cachedSettings;
}

export function getKokoroSettingsServerSnapshot(): KokoroSettings {
  return DEFAULT_KOKORO_SETTINGS;
}

export function writeKokoroSettings(patch: Partial<KokoroSettings>): KokoroSettings {
  const next = normalizeKokoroSettings({ ...readKokoroSettings(), ...patch });
  cachedSettings = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(KOKORO_SETTINGS_KEY, JSON.stringify(next));
    } catch {
      // Private mode can block storage; keep the in-memory choice for this visit.
    }
  }
  for (const listener of settingsListeners) listener();
  return next;
}

/** True when this browser can host the Kokoro worker (WASM). */
export function kokoroSupported(): boolean {
  return typeof Worker !== "undefined" && typeof WebAssembly !== "undefined";
}

/** Sentence script for a tutor reply. Fenced code is left out of the spoken text. */
export function tutorRaScript(content: string): RaSentence[] {
  const withoutFences = String(content ?? "").replace(/```[\s\S]*?(?:```|$)/g, "\n").replace(/~~~[\s\S]*?(?:~~~|$)/g, "\n");
  const out: RaSentence[] = [];
  for (const part of splitRichSentences(withoutFences)) {
    const spoken = stripForSpeech(part.spoken || part.display).trim();
    if (spoken) out.push({ spoken, anchor: false });
  }
  return out;
}
