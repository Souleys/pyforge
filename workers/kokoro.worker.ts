// Kokoro TTS worker: downloads the model once, then synthesizes speech off the UI thread.
/// <reference lib="webworker" />

import { KokoroTTS } from "kokoro-js";
import { env } from "@huggingface/transformers";
import { encodePcm16Wav, inspectKokoroAudio } from "../lib/kokoro-audio";
import { KOKORO_MODEL_ID, type KokoroVoiceId } from "../lib/kokoro";

function configureWasmThreads() {
  if (!self.crossOriginIsolated) return;
  const cores = navigator.hardwareConcurrency || 2;
  if (env.backends.onnx.wasm) env.backends.onnx.wasm.numThreads = Math.max(1, Math.min(4, cores));
}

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
const deviceUsed = "wasm" as const;
const dtypeUsed = "q8" as const;
let cancelled = new Set<number>();
let generateChain: Promise<void> = Promise.resolve();

function enqueueGenerate(task: () => Promise<void>): Promise<void> {
  const run = generateChain.then(task, task);
  generateChain = run.then(
    () => undefined,
    () => undefined
  );
  return run;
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

async function loadModel(forceReload = false): Promise<KokoroTTS> {
  if (tts && !forceReload) return tts;
  if (loadPromise && !forceReload) return loadPromise;
  if (forceReload) {
    tts = null;
    loadPromise = null;
  }
  loadPromise = (async () => {
    configureWasmThreads();
    // WASM q8 is the path that transcribed as English on production.
    // WebGPU is skipped: q8 on WebGPU is unsupported by kokoro-js, and
    // Android/Windows WebGPU has produced corrupted Kokoro audio.
    tts = await KokoroTTS.from_pretrained(KOKORO_MODEL_ID, {
      dtype: dtypeUsed,
      device: deviceUsed,
      progress_callback: (info: ProgressInfo) => postProgress(info),
    });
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

async function synthesize(text: string, voice: KokoroVoiceId, speed: number) {
  let model = await loadModel();
  let audio = await model.generate(text, { voice, speed });
  let health = inspectKokoroAudio(audio.audio, text);
  if (!health.ok) {
    console.warn("Kokoro audio failed the health check, reloading WASM q8", health);
    model = await loadModel(true);
    audio = await model.generate(text, { voice, speed });
    health = inspectKokoroAudio(audio.audio, text);
  }
  if (!health.ok) throw new Error(`Kokoro produced unusable audio (${health.reason}).`);
  return audio;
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
      self.postMessage({ type: "ready", device: deviceUsed, dtype: dtypeUsed });
    } catch (err) {
      const detail = err instanceof Error ? err.message : "Could not load the Kokoro voice.";
      self.postMessage({ type: "error", message: detail });
    }
    return;
  }

  if (message.type === "generate") {
    const { id, text, voice, speed } = message;
    cancelled.delete(id);
    await enqueueGenerate(async () => {
      try {
        if (cancelled.has(id)) {
          self.postMessage({ type: "cancelled", id });
          return;
        }
        const audio = await synthesize(text, voice, speed);
        if (cancelled.has(id)) {
          self.postMessage({ type: "cancelled", id });
          return;
        }
        const wav = encodePcm16Wav(audio.audio, audio.sampling_rate || 24000);
        self.postMessage(
          { type: "audio", id, wav, sampleRate: audio.sampling_rate || 24000, device: deviceUsed, dtype: dtypeUsed },
          [wav]
        );
      } catch (err) {
        if (cancelled.has(id)) {
          self.postMessage({ type: "cancelled", id });
          return;
        }
        const detail = err instanceof Error ? err.message : "Speech generation failed.";
        self.postMessage({ type: "error", id, message: detail });
      }
    });
  }
};
