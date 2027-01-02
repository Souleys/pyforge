// Main-thread client for the Kokoro workers. The first worker loads the model
// after Listen. A second worker starts afterward so the next sentence can be
// generated while the current sentence plays.

import {
  kokoroSupported,
  readKokoroSettings,
  type KokoroVoiceId,
} from "./kokoro";

export type KokoroProgress = {
  status: string;
  file: string;
  loaded: number;
  total: number;
  percent: number;
};

export type KokoroReady = { device: "webgpu" | "wasm"; dtype: string };
export let lastKokoroClip: { device: string; dtype: string; sampleRate: number } | null = null;

type Pending = {
  resolve: (wav: ArrayBuffer) => void;
  reject: (err: Error) => void;
  worker: Worker;
};

type Slot = { worker: Worker; busy: number; ready: boolean };

let primary: Slot | null = null;
let secondary: Slot | null = null;
let ready: KokoroReady | null = null;
let loadPromise: Promise<KokoroReady> | null = null;
let seq = 1;
const pending = new Map<number, Pending>();
const progressListeners = new Set<(progress: KokoroProgress) => void>();
const readyListeners = new Set<(info: KokoroReady) => void>();

function emitProgress(progress: KokoroProgress) {
  for (const listener of progressListeners) listener(progress);
}

function emitReady(info: KokoroReady) {
  for (const listener of readyListeners) listener(info);
}

export function onKokoroProgress(listener: (progress: KokoroProgress) => void): () => void {
  progressListeners.add(listener);
  return () => {
    progressListeners.delete(listener);
  };
}

export function onKokoroReady(listener: (info: KokoroReady) => void): () => void {
  readyListeners.add(listener);
  if (ready) listener(ready);
  return () => {
    readyListeners.delete(listener);
  };
}

export function getKokoroReady(): KokoroReady | null {
  return ready;
}

function createSlot(reportProgress: boolean): Slot {
  const worker = new Worker(new URL("../workers/kokoro.worker.ts", import.meta.url), { type: "module" });
  const slot: Slot = { worker, busy: 0, ready: false };
  worker.onmessage = (event: MessageEvent) => {
    const data = event.data as {
      type?: string;
      id?: number;
      wav?: ArrayBuffer;
      message?: string;
      device?: "webgpu" | "wasm";
      dtype?: string;
      sampleRate?: number;
      status?: string;
      file?: string;
      loaded?: number;
      total?: number;
      percent?: number;
    };
    if (data?.type === "progress") {
      if (!reportProgress) return;
      emitProgress({
        status: String(data.status ?? "progress"),
        file: String(data.file ?? ""),
        loaded: Number(data.loaded ?? 0),
        total: Number(data.total ?? 0),
        percent: Number(data.percent ?? 0),
      });
      return;
    }
    if (data?.type === "ready") {
      slot.ready = true;
      if (reportProgress) {
        ready = { device: data.device === "webgpu" ? "webgpu" : "wasm", dtype: String(data.dtype ?? "q8") };
        emitReady(ready);
      }
      return;
    }
    if (data?.type === "audio" && typeof data.id === "number" && data.wav) {
      slot.busy = Math.max(0, slot.busy - 1);
      lastKokoroClip = {
        device: data.device === "webgpu" ? "webgpu" : "wasm",
        dtype: String(data.dtype ?? "q8"),
        sampleRate: Number(data.sampleRate ?? 24000),
      };
      if (ready && (ready.device !== lastKokoroClip.device || ready.dtype !== lastKokoroClip.dtype)) {
        ready = { device: lastKokoroClip.device === "webgpu" ? "webgpu" : "wasm", dtype: lastKokoroClip.dtype };
      }
      const entry = pending.get(data.id);
      pending.delete(data.id);
      entry?.resolve(data.wav);
      return;
    }
    if (data?.type === "cancelled" && typeof data.id === "number") {
      slot.busy = Math.max(0, slot.busy - 1);
      const entry = pending.get(data.id);
      pending.delete(data.id);
      entry?.reject(new Error("cancelled"));
      return;
    }
    if (data?.type === "error") {
      slot.busy = Math.max(0, slot.busy - 1);
      const err = new Error(data.message || "Kokoro speech failed.");
      if (typeof data.id === "number") {
        const entry = pending.get(data.id);
        pending.delete(data.id);
        entry?.reject(err);
      } else if (reportProgress) {
        for (const listener of loadErrorListeners) listener(err.message);
      }
    }
  };
  worker.onerror = (event) => {
    const err = new Error(event.message || "The Kokoro worker failed.");
    for (const [id, entry] of pending) {
      if (entry.worker !== worker) continue;
      pending.delete(id);
      entry.reject(err);
    }
    if (reportProgress) {
      loadPromise = null;
      ready = null;
      primary = null;
    } else {
      secondary = null;
    }
  };
  return slot;
}

function startSecondary() {
  if (secondary || typeof Worker === "undefined") return;
  try {
    secondary = createSlot(false);
    secondary.worker.postMessage({ type: "load" });
  } catch {
    secondary = null;
  }
}

function ensurePrimary(): Slot {
  if (primary) return primary;
  primary = createSlot(true);
  return primary;
}

function pickSlot(): Slot {
  const first = ensurePrimary();
  if (secondary?.ready && secondary.busy <= first.busy) return secondary;
  return first;
}

/** Start the worker and download the model. Safe to call more than once. */
export function loadKokoro(): Promise<KokoroReady> {
  if (!kokoroSupported()) return Promise.reject(new Error("This browser cannot run the Kokoro voice."));
  if (ready) return Promise.resolve(ready);
  if (loadPromise) return loadPromise;
  loadPromise = new Promise<KokoroReady>((resolve, reject) => {
    const stopReady = onKokoroReady((info) => {
      stopReady();
      stopError();
      resolve(info);
    });
    const stopError = onKokoroLoadError((message) => {
      stopReady();
      stopError();
      loadPromise = null;
      reject(new Error(message));
    });
    try {
      ensurePrimary().worker.postMessage({ type: "load" });
      // Load the second model in parallel so the next sentence can generate during playback.
      startSecondary();
    } catch (err) {
      stopReady();
      stopError();
      loadPromise = null;
      reject(err instanceof Error ? err : new Error("Could not start the Kokoro worker."));
    }
  });
  return loadPromise;
}

const loadErrorListeners = new Set<(message: string) => void>();

function onKokoroLoadError(listener: (message: string) => void): () => void {
  loadErrorListeners.add(listener);
  return () => {
    loadErrorListeners.delete(listener);
  };
}

export function cancelKokoroGeneration(id: number) {
  const entry = pending.get(id);
  pending.get(id)?.reject(new Error("cancelled"));
  pending.delete(id);
  try {
    entry?.worker.postMessage({ type: "cancel", id });
  } catch {
    // ignore
  }
}

export function cancelAllKokoroGeneration() {
  for (const id of [...pending.keys()]) cancelKokoroGeneration(id);
}

/** Synthesize one sentence. Loads the model on first use. */
export async function generateKokoroSpeech(
  text: string,
  opts: { voice?: KokoroVoiceId; speed?: number } = {}
): Promise<{ id: number; wav: ArrayBuffer }> {
  await loadKokoro();
  const settings = readKokoroSettings();
  const id = seq++;
  const slot = pickSlot();
  slot.busy += 1;
  const wav = await new Promise<ArrayBuffer>((resolve, reject) => {
    pending.set(id, { resolve, reject, worker: slot.worker });
    try {
      slot.worker.postMessage({
        type: "generate",
        id,
        text,
        voice: opts.voice ?? settings.voice,
        speed: opts.speed ?? settings.rate,
      });
    } catch (err) {
      pending.delete(id);
      slot.busy = Math.max(0, slot.busy - 1);
      reject(err instanceof Error ? err : new Error("Could not start speech generation."));
    }
  });
  return { id, wav };
}
