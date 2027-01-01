// Kokoro TTS worker: downloads the model once, then synthesizes speech off the UI thread.
/// <reference lib="webworker" />

import { KokoroTTS } from "kokoro-js";
import { KOKORO_DTYPE, KOKORO_MODEL_ID, type KokoroVoiceId } from "../lib/kokoro";

type LoadMessage = { type: "load" };
type GenerateMessage = { type: "generate"; id: number; text: string; voice: KokoroVoiceId; speed: number };
type CancelMessage = { type: "cancel"; id: number };
type InMessage = LoadMessage | GenerateMessage | CancelMessage;

type ProgressInfo = {
  status?: string;
  file?: string;
  loaded?: number;
  total?: number;
  progress?: number;
};

let tts: KokoroTTS | null = null;
let loadPromise: Promise<KokoroTTS> | null = null;
let deviceUsed: "webgpu" | "wasm" = "wasm";
let cancelled = new Set<number>();

async function hasWebGPU(): Promise<boolean> {
  try {
    const gpu = (navigator as Navigator & { gpu?: { requestAdapter: () => Promise<unknown> } }).gpu;
    if (!gpu) return false;
    return Boolean(await gpu.requestAdapter());
  } catch {
    return false;
  }
}

function postProgress(info: ProgressInfo) {
  const loaded = typeof info.loaded === "number" ? info.loaded : 0;
  const total = typeof info.total === "number" ? info.total : 0;
  const percent =
    typeof info.progress === "number"
      ? info.progress
      : total > 0
        ? Math.max(0, Math.min(100, (loaded / total) * 100))
        : 0;
  self.postMessage({
    type: "progress",
    status: info.status ?? "progress",
    file: info.file ?? "",
    loaded,
    total,
    percent,
  });
}

async function loadModel(): Promise<KokoroTTS> {
  if (tts) return tts;
  if (loadPromise) return loadPromise;
  loadPromise = (async () => {
    const progress_callback = (info: ProgressInfo) => postProgress(info);
    if (await hasWebGPU()) {
      try {
        tts = await KokoroTTS.from_pretrained(KOKORO_MODEL_ID, {
          dtype: KOKORO_DTYPE,
          device: "webgpu",
          progress_callback,
        });
        deviceUsed = "webgpu";
        return tts;
      } catch (err) {
        console.warn("Kokoro WebGPU load failed, falling back to WASM", err);
      }
    }
    tts = await KokoroTTS.from_pretrained(KOKORO_MODEL_ID, {
      dtype: KOKORO_DTYPE,
      device: "wasm",
      progress_callback,
    });
    deviceUsed = "wasm";
    return tts;
  })();
  try {
    return await loadPromise;
  } catch (err) {
    loadPromise = null;
    tts = null;
    throw err;
  }
}

self.onmessage = async (event: MessageEvent<InMessage>) => {
  const message = event.data;
  if (!message || typeof message !== "object") return;

  if (message.type === "cancel") {
    cancelled.add(message.id);
    return;
  }

  if (message.type === "load") {
    try {
      await loadModel();
      self.postMessage({ type: "ready", device: deviceUsed, dtype: KOKORO_DTYPE });
    } catch (err) {
      const detail = err instanceof Error ? err.message : "Could not load the Kokoro voice.";
      self.postMessage({ type: "error", message: detail });
    }
    return;
  }

  if (message.type === "generate") {
    const { id, text, voice, speed } = message;
    cancelled.delete(id);
    try {
      const model = await loadModel();
      if (cancelled.has(id)) {
        self.postMessage({ type: "cancelled", id });
        return;
      }
      const audio = await model.generate(text, { voice, speed });
      if (cancelled.has(id)) {
        self.postMessage({ type: "cancelled", id });
        return;
      }
      const wav = audio.toWav();
      self.postMessage({ type: "audio", id, wav, sampleRate: audio.sampling_rate }, [wav]);
    } catch (err) {
      if (cancelled.has(id)) {
        self.postMessage({ type: "cancelled", id });
        return;
      }
      const detail = err instanceof Error ? err.message : "Speech generation failed.";
      self.postMessage({ type: "error", id, message: detail });
    }
  }
};
