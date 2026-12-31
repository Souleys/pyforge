"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Loader2, Square, Volume2 } from "lucide-react";
import { useApp } from "./app-context";
import { clampSpeechRate, resolveVoice, speechSupported } from "@/lib/speech";
import { parseGeminiVoice } from "@/lib/providers";
import { prefetchTargets, sentenceSpeechItems, speechCacheKey } from "@/lib/speech-queue";
import type { RaSentence } from "@/lib/readalong";

// ------------------------------------------------------------------ Voices

export type VoicesState = {
  status: "loading" | "ready" | "unavailable";
  voices: SpeechSynthesisVoice[];
};

const LOADING_VOICES: VoicesState = { status: "loading", voices: [] };
let voicesState: VoicesState = LOADING_VOICES;
const voiceListeners = new Set<() => void>();
let voicesStarted = false;
let voicesTimer: ReturnType<typeof setTimeout> | null = null;

function emitVoices(next: VoicesState) {
  voicesState = next;
  for (const listener of voiceListeners) listener();
}

function refreshVoices(timerExpired = false) {
  if (!speechSupported()) {
    if (voicesState.status !== "unavailable") emitVoices({ status: "unavailable", voices: [] });
    return;
  }
  let list: SpeechSynthesisVoice[] = [];
  try {
    list = Array.from(window.speechSynthesis.getVoices() || []);
  } catch {
    list = [];
  }
  if (list.length > 0) {
    if (voicesTimer) {
      clearTimeout(voicesTimer);
      voicesTimer = null;
    }
    const same =
      voicesState.status === "ready" &&
      voicesState.voices.length === list.length &&
      voicesState.voices.every((v, i) => v.voiceURI === list[i].voiceURI && v.name === list[i].name && v.lang === list[i].lang);
    if (!same) emitVoices({ status: "ready", voices: list });
    return;
  }
  // Some browsers fill the voice list a moment after the first call, so wait
  // for "voiceschanged" before deciding that browser speech is not available.
  if (timerExpired || voicesState.status === "ready") {
    if (voicesState.status !== "unavailable") emitVoices({ status: "unavailable", voices: [] });
  }
}

function startVoices() {
  if (voicesStarted || typeof window === "undefined") return;
  voicesStarted = true;
  if (!speechSupported()) {
    emitVoices({ status: "unavailable", voices: [] });
    return;
  }
  const onChange = () => refreshVoices();
  try {
    window.speechSynthesis.addEventListener("voiceschanged", onChange);
  } catch {
    window.speechSynthesis.onvoiceschanged = onChange;
  }
  // Some engines fire the event on window instead of speechSynthesis.
  window.addEventListener("voiceschanged", onChange);
  refreshVoices();
  voicesTimer = setTimeout(() => {
    voicesTimer = null;
    if (voicesState.status === "loading") refreshVoices(true);
  }, 1500);
}

function subscribeVoices(listener: () => void) {
  voiceListeners.add(listener);
  startVoices();
  return () => {
    voiceListeners.delete(listener);
  };
}

function getVoicesSnapshot(): VoicesState {
  return voicesState;
}

function getVoicesServerSnapshot(): VoicesState {
  return LOADING_VOICES;
}

/** Current browser voice list and loading state. */
export function useVoices(): VoicesState {
  return useSyncExternalStore(subscribeVoices, getVoicesSnapshot, getVoicesServerSnapshot);
}

// ------------------------------------------------------------------ Read-along highlight

type Highlight = { owner: string; ordinal: number };

let activeHighlight: Highlight | null = null;
let activeHighlightEl: HTMLElement | null = null;
let scrollRequested = false;

function clearHighlightAttrs() {
  if (typeof document === "undefined") return;
  const nodes = document.querySelectorAll("[data-ra-active]");
  for (const node of nodes) node.removeAttribute("data-ra-active");
}

/** Stop any smooth scroll that the highlight started. */
function cancelHighlightScroll() {
  if (!scrollRequested) return;
  scrollRequested = false;
  try {
    // An instant scroll to the current position cancels an animated scroll.
    window.scrollTo({ top: window.scrollY, left: window.scrollX, behavior: "instant" as ScrollBehavior });
  } catch {
    // ignore
  }
}

function keepHighlightInView(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || document.documentElement.clientHeight;
  // Never scroll when the sentence is already fully visible.
  if (rect.top >= 0 && rect.bottom <= vh) return;
  const reduce =
    typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  scrollRequested = true;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center", inline: "nearest" });
}

function setHighlight(next: Highlight | null) {
  if (typeof document === "undefined") {
    activeHighlight = next;
    return;
  }
  if (next === null) {
    if (activeHighlight !== null || activeHighlightEl) {
      clearHighlightAttrs();
      activeHighlight = null;
      activeHighlightEl = null;
      cancelHighlightScroll();
    }
    return;
  }
  const same = Boolean(
    activeHighlight && activeHighlight.owner === next.owner && activeHighlight.ordinal === next.ordinal
  );
  if (same && activeHighlightEl && activeHighlightEl.isConnected && activeHighlightEl.hasAttribute("data-ra-active")) {
    return;
  }
  if (!same) {
    clearHighlightAttrs();
    activeHighlightEl = null;
  }
  activeHighlight = next;
  const els: HTMLElement[] = [];
  for (const node of document.querySelectorAll("[data-ra-owner]")) {
    if (node instanceof HTMLElement && node.dataset.raOwner === next.owner) els.push(node);
  }
  const el = els[next.ordinal];
  if (!el) {
    activeHighlightEl = null;
    return;
  }
  el.setAttribute("data-ra-active", "true");
  activeHighlightEl = el;
  if (!same) keepHighlightInView(el);
}

/** Remove the highlight and stop any highlight scrolling. */
export function clearReadAlongHighlight(): void {
  setHighlight(null);
}

function sentenceOrdinals(script: RaSentence[]): number[] {
  let n = 0;
  return script.map((s) => (s.anchor ? n++ : -1));
}

function showSentence(owner: string, script: RaSentence[], ordinals: number[], index: number) {
  if (index < 0 || index >= script.length) return;
  const ord = ordinals[index];
  if (ord < 0) return;
  setHighlight({ owner, ordinal: ord });
}

// ------------------------------------------------------------------ Speaking

export type SpeakOptions = { voiceURI?: string; rate?: number; startSentence?: number };
export type PlayResult = { notice?: string };

type SpeechPhase = "preparing" | "speaking";

let speakingId: string | null = null;
let speechPhase: SpeechPhase = "speaking";
let speechSnapshot: { id: string | null; phase: SpeechPhase } = { id: null, phase: "speaking" };
const speechListeners = new Set<() => void>();
let speechSession = 0;
let activeUtterance: SpeechSynthesisUtterance | null = null;
// Gemini (natural) voice playback state: one audio clip and one request per sentence.
let sentenceAudioElement: HTMLAudioElement | null = null;
let stopCurrentSentenceAudio: (() => void) | null = null;
/** Finished sentence audio, keyed by voice + sentence text (so a repeat press skips the API). */
const geminiSentenceCache = new Map<string, string>();
/** Requests that are still loading, keyed like the cache. */
const geminiPending = new Map<string, { promise: Promise<string>; controller: AbortController }>();
/** Fetch controllers belonging to the current playback session. */
let geminiSessionControllers = new Set<AbortController>();
// Browser voice timing-fallback timers for the current chunk.
let timingTimers: ReturnType<typeof setTimeout>[] = [];
let chunkToken = 0;

/** Estimated speaking speed of browser voices at rate 1, in characters per second. */
const BROWSER_CPS = 14;

function clearTimingTimers() {
  for (const t of timingTimers) clearTimeout(t);
  timingTimers = [];
}

function emitSpeech(next: string | null, phase: SpeechPhase = "speaking") {
  const nextPhase: SpeechPhase = next === null ? "speaking" : phase;
  if (speakingId === next && speechPhase === nextPhase) return;
  speakingId = next;
  speechPhase = nextPhase;
  speechSnapshot = { id: next, phase: nextPhase };
  if (next === null) setHighlight(null);
  for (const listener of speechListeners) listener();
}

function subscribeSpeech(listener: () => void) {
  speechListeners.add(listener);
  return () => {
    speechListeners.delete(listener);
  };
}

function getSpeakingSnapshot(): string | null {
  return speakingId;
}

function getSpeakingServerSnapshot(): string | null {
  return null;
}

const SPEECH_SERVER_SNAPSHOT: { id: string | null; phase: SpeechPhase } = { id: null, phase: "speaking" };

/** The id of the button that is speaking now, or null. */
export function getSpeakingId(): string | null {
  return speakingId;
}

/** Cancel all in-flight sentence requests from the current session. */
function abortGeminiSession() {
  for (const controller of geminiSessionControllers) controller.abort();
  for (const [key, entry] of geminiPending) {
    if (geminiSessionControllers.has(entry.controller)) geminiPending.delete(key);
  }
  geminiSessionControllers = new Set<AbortController>();
}

/** Stop any speech or audio at once and reset the button labels. */
export function stopSpeaking(): void {
  speechSession += 1;
  chunkToken += 1;
  clearTimingTimers();
  abortGeminiSession();

  activeUtterance = null;
  if (stopCurrentSentenceAudio) {
    const stop = stopCurrentSentenceAudio;
    stopCurrentSentenceAudio = null;
    stop();
  }
  if (sentenceAudioElement) {
    const audio = sentenceAudioElement;
    sentenceAudioElement = null;
    try {
      audio.pause();
      audio.currentTime = 0;
    } catch {
      // ignore
    }
    audio.onended = null;
    audio.onerror = null;
  }
  try {
    if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
  } catch {
    // ignore engines that throw when idle
  }
  setHighlight(null);
  emitSpeech(null);
}

function browserVoices(): SpeechSynthesisVoice[] {
  if (!speechSupported()) return [];
  try {
    return Array.from(window.speechSynthesis.getVoices() || []);
  } catch {
    return [];
  }
}

type ChunkSegment = { start: number; end: number; sentence: number };
type SpeechChunk = { text: string; segments: ChunkSegment[] };

/**
 * Group spoken sentences into short chunks for browser speech (same shape as
 * chunkForSpeech) and remember where each sentence starts in the chunk.
 */
function buildSpeechChunks(script: RaSentence[], maxLen = 180, startSentence = 0): SpeechChunk[] {
  const pieces: { text: string; sentence: number }[] = [];
  script.forEach((sentence, index) => {
    if (index < startSentence) return;
    const spoken = sentence.spoken.trim();
    if (!spoken) return;
    if (spoken.length <= maxLen) {
      pieces.push({ text: spoken, sentence: index });
      return;
    }
    let part = "";
    for (const word of spoken.split(/\s+/)) {
      if (!word) continue;
      if (part && (part + " " + word).length > maxLen) {
        pieces.push({ text: part, sentence: index });
        part = word;
      } else {
        part = part ? `${part} ${word}` : word;
      }
    }
    if (part) pieces.push({ text: part, sentence: index });
  });
  const chunks: SpeechChunk[] = [];
  let current: SpeechChunk | null = null;
  const flush = () => {
    if (current) chunks.push(current);
    current = null;
  };
  for (const piece of pieces) {
    if (current && current.text.length + 1 + piece.text.length > maxLen) flush();
    if (!current) {
      current = { text: piece.text, segments: [{ start: 0, end: piece.text.length, sentence: piece.sentence }] };
    } else {
      const start = current.text.length + 1;
      current.text = `${current.text} ${piece.text}`;
      current.segments.push({ start, end: current.text.length, sentence: piece.sentence });
    }
  }
  flush();
  return chunks;
}

/**
 * Free browser speech: speak the script's sentences in short chunks, in order.
 * Highlights the spoken sentence using boundary events, or a timing estimate
 * when the voice does not send boundary events.
 */
export function speakAloud(id: string, script: RaSentence[], options: SpeakOptions = {}): void {
  if (!speechSupported()) return;
  const startSentence = Math.max(0, Math.floor(options.startSentence ?? 0));
  const chunks = buildSpeechChunks(script, 180, startSentence);
  if (chunks.length === 0) return;
  stopSpeaking();
  const synth = window.speechSynthesis;
  const voices = browserVoices();
  const lang = (typeof navigator !== "undefined" && navigator.language) || "en-US";
  const voice = resolveVoice(voices, options.voiceURI, lang);
  const rate = clampSpeechRate(options.rate);
  const session = ++speechSession;
  const ordinals = sentenceOrdinals(script);
  emitSpeech(id);

  const speakAt = (index: number) => {
    if (session !== speechSession) return;
    if (index >= chunks.length) {
      activeUtterance = null;
      clearTimingTimers();
      if (session === speechSession) emitSpeech(null);
      return;
    }
    const chunk = chunks[index];
    clearTimingTimers();
    const token = ++chunkToken;
    const utterance = new SpeechSynthesisUtterance(chunk.text);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || lang;
    } else {
      utterance.lang = lang;
    }
    utterance.rate = rate;
    utterance.pitch = 1;
    utterance.volume = 1;

    const first = chunk.segments[0];
    if (first) showSentence(id, script, ordinals, first.sentence);

    // Timing estimate, used when the voice does not send boundary events.
    // The chunk length and the speaking speed decide when each sentence starts.
    const cps = BROWSER_CPS * rate;
    for (let i = 1; i < chunk.segments.length; i++) {
      const seg = chunk.segments[i];
      if (seg.sentence === chunk.segments[i - 1].sentence) continue;
      const delay = Math.max(0, Math.round((seg.start / cps) * 1000));
      timingTimers.push(
        setTimeout(() => {
          if (session !== speechSession || token !== chunkToken) return;
          showSentence(id, script, ordinals, seg.sentence);
        }, delay)
      );
    }

    utterance.onboundary = (event: SpeechSynthesisEvent) => {
      if (session !== speechSession || token !== chunkToken) return;
      // Real word/sentence boundary events: trust them instead of the estimate.
      clearTimingTimers();
      const charIndex = typeof event.charIndex === "number" ? event.charIndex : 0;
      let seg = chunk.segments[0];
      for (const candidate of chunk.segments) {
        if (charIndex >= candidate.start) seg = candidate;
        else break;
      }
      if (seg) showSentence(id, script, ordinals, seg.sentence);
    };
    utterance.onend = () => {
      if (session !== speechSession || token !== chunkToken) return;
      clearTimingTimers();
      speakAt(index + 1);
    };
    utterance.onerror = (event) => {
      const error = (event as SpeechSynthesisErrorEvent | undefined)?.error;
      if (error === "interrupted" || error === "canceled") return;
      clearTimingTimers();
      if (session === speechSession) {
        speechSession += 1;
        activeUtterance = null;
        emitSpeech(null);
      }
    };
    activeUtterance = utterance;
    try {
      synth.speak(utterance);
    } catch {
      clearTimingTimers();
      if (session === speechSession) {
        activeUtterance = null;
        emitSpeech(null);
      }
    }
  };
  speakAt(0);
}

// Keep the reference to the current utterance: some browsers stop long speech
// when the utterance object is garbage-collected.
export function currentUtterance(): SpeechSynthesisUtterance | null {
  return activeUtterance;
}

/**
 * Get the audio URL for one sentence. Uses the per-sentence cache first, joins
 * an existing request for the same voice + sentence, and otherwise asks the
 * server for this sentence only.
 */
function fetchSentenceAudio(voice: string, text: string): Promise<string> {
  const key = speechCacheKey(voice, text);
  const cached = geminiSentenceCache.get(key);
  if (cached) return Promise.resolve(cached);
  const existing = geminiPending.get(key);
  if (existing) {
    geminiSessionControllers.add(existing.controller);
    return existing.promise;
  }
  const controller = new AbortController();
  geminiSessionControllers.add(controller);
  const promise = (async () => {
    try {
      const res = await fetch("/api/read-aloud", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voice }),
        signal: controller.signal,
      });
      if (!res.ok) {
        let message = res.status === 404 ? "the speech service is not available" : "request failed";
        try {
          const data = (await res.json()) as { error?: unknown };
          if (typeof data?.error === "string" && data.error.trim()) message = data.error.trim();
        } catch {
          // keep the generic message
        }
        throw new Error(message);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      geminiSentenceCache.set(key, url);
      return url;
    } finally {
      const current = geminiPending.get(key);
      if (current && current.controller === controller) geminiPending.delete(key);
      geminiSessionControllers.delete(controller);
    }
  })();
  geminiPending.set(key, { promise, controller });
  return promise;
}

/** Play one sentence of Gemini audio. */
function playSentenceAudio(url: string, rate: number, session: number, onPlaying?: () => void): Promise<void> {
  return new Promise((resolve, reject) => {
    let audio: HTMLAudioElement;
    try {
      audio = new Audio(url);
    } catch {
      reject(new Error("audio playback failed"));
      return;
    }
    sentenceAudioElement = audio;
    audio.playbackRate = rate;
    let settled = false;
    const finish = (fn: () => void, pauseFirst = false) => {
      if (settled) return;
      settled = true;
      if (pauseFirst) {
        try {
          audio.pause();
          audio.currentTime = 0;
        } catch {
          // ignore
        }
      }
      if (sentenceAudioElement === audio) sentenceAudioElement = null;
      if (stopCurrentSentenceAudio === stop) stopCurrentSentenceAudio = null;
      audio.onended = null;
      audio.onerror = null;
      fn();
    };
    const stop = () => finish(() => resolve(), true);
    stopCurrentSentenceAudio = stop;
    audio.onended = () => finish(() => resolve());
    audio.onerror = () => finish(() => {
      if (session === speechSession) reject(new Error("audio playback failed"));
      else resolve();
    });
    audio
      .play()
      .then(() => {
        if (settled || session !== speechSession) return;
        onPlaying?.();
      })
      .catch(() => finish(() => {
        if (session === speechSession) reject(new Error("audio playback failed"));
        else resolve();
      }));
  });
}

/**
 * Play a block of text. Uses the free browser voice, or the Google Gemini
 * natural voice when a Gemini voice is selected in preferences. Falls back to
 * the browser voice with a short notice when the Google call fails.
 */
function errorReason(err: unknown): string {
  return (err instanceof Error && err.message ? err.message.slice(0, 180) : "request failed").replace(/[.\s]+$/, "");
}

export async function playAloud(id: string, script: RaSentence[], options: SpeakOptions = {}): Promise<PlayResult> {
  const geminiId = parseGeminiVoice(options.voiceURI);
  if (!geminiId) {
    speakAloud(id, script, options);
    return {};
  }
  const items = sentenceSpeechItems(script);
  if (items.length === 0) return {};
  stopSpeaking();
  const rate = clampSpeechRate(options.rate);
  const session = ++speechSession;
  const ordinals = sentenceOrdinals(script);
  // The button shows "Preparing…" until the first sentence starts playing.
  emitSpeech(id, "preparing");
  const ensure = (index: number): Promise<string> => fetchSentenceAudio(geminiId, items[index].text);
  const prefetch = (index: number) => {
    if (index < 0 || index >= items.length) return;
    // Later failures stay quiet here and are retried when their turn comes.
    ensure(index).catch(() => {});
  };
  try {
    for (let i = 0; i < items.length; i++) {
      if (session !== speechSession) return {};
      let url: string;
      try {
        url = await ensure(i);
      } catch (err) {
        if (session !== speechSession) return {};
        if (i === 0) throw err;
        try {
          url = await ensure(i);
        } catch (err2) {
          if (session !== speechSession) return {};
          const reason = errorReason(err2);
          stopSpeaking();
          if (browserVoices().length > 0) {
            speakAloud(id, script, { rate: options.rate, startSentence: items[i].sentenceIndex });
            return { notice: `Google voice stopped (${reason}). Continuing with the browser voice.` };
          }
          return { notice: `Google voice stopped (${reason}). No browser voice is available to continue.` };
        }
      }
      if (session !== speechSession) return {};
      // Keep the next one or two sentences ready while this sentence plays.
      for (const target of prefetchTargets(i, items.length, 2)) prefetch(target);
      showSentence(id, script, ordinals, items[i].sentenceIndex);
      if (i === 0) {
        await playSentenceAudio(url, rate, session, () => emitSpeech(id, "speaking"));
      } else {
        await playSentenceAudio(url, rate, session);
      }
    }
    if (session === speechSession) emitSpeech(null);
    return {};
  } catch (err) {
    if (session !== speechSession) return {};
    const reason = errorReason(err);
    stopSpeaking();
    if (browserVoices().length > 0) {
      speakAloud(id, script, { rate: options.rate });
      return { notice: `Google voice unavailable: ${reason}. Using the browser voice instead.` };
    }
    return { notice: `Google voice unavailable: ${reason}. No browser voice is available to fall back to.` };
  }
}

// Stop speaking when the page is hidden or the user leaves the page.
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", stopSpeaking);
  window.addEventListener("beforeunload", stopSpeaking);
}

/** Speaking state for the current page. */
export function useSpeakingId(): string | null {
  return useSyncExternalStore(subscribeSpeech, getSpeakingSnapshot, getSpeakingServerSnapshot);
}

/** Active speaker id and phase ("preparing" while the first Gemini clip loads). */
export function useSpeechPlayback(): { id: string | null; phase: SpeechPhase } {
  return useSyncExternalStore(subscribeSpeech, () => speechSnapshot, () => SPEECH_SERVER_SNAPSHOT);
}

// ------------------------------------------------------------------ UI

/**
 * Short note shown when the browser has no voices and no Gemini voice is chosen.
 * Returns null while voices are loading or available.
 */
export function ReadAloudNote({ className = "" }: { className?: string }) {
  const { state } = useApp();
  const { status } = useVoices();
  if (status !== "unavailable") return null;
  // With a Google Gemini voice selected, speech can still work with a Google key.
  if (parseGeminiVoice(state?.prefs.readAloudVoice) !== null) return null;
  return <span className={`text-xs text-muted ${className}`}>Reading out loud is not available in this browser.</span>;
}

/**
 * Listen / Stop button for a block of text. Hidden when the browser has no
 * voices and no Gemini voice is selected (use ReadAloudNote for the explanation).
 */
export default function ReadAloudButton({
  id,
  script,
  what = "this text",
  className = "",
}: {
  id: string;
  script: RaSentence[];
  what?: string;
  className?: string;
}) {
  const { state, toast } = useApp();
  const { status } = useVoices();
  const { id: activeId, phase } = useSpeechPlayback();
  const speaking = activeId === id;
  const preparing = speaking && phase === "preparing";
  const geminiSelected = parseGeminiVoice(state?.prefs.readAloudVoice) !== null;

  // Leaving the screen (tab switch, grading, page change) stops its speech and clears its highlight.
  useEffect(() => {
    return () => {
      if (getSpeakingId() === id) stopSpeaking();
    };
  }, [id]);

  if (status === "unavailable" && !geminiSelected) return null;
  const ready = status === "ready" || geminiSelected;

  const toggle = () => {
    if (!ready) return;
    if (speaking) {
      stopSpeaking();
      return;
    }
    void playAloud(id, script, {
      voiceURI: state?.prefs.readAloudVoice,
      rate: state?.prefs.readAloudRate,
    }).then((result) => {
      if (result.notice) toast(result.notice, "info");
    });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={!ready}
      aria-pressed={speaking}
      aria-busy={preparing || undefined}
      title={preparing ? "Stop preparing the voice" : speaking ? "Stop reading out loud" : "Read out loud"}
      className={`btn-soft w-28 shrink-0 whitespace-nowrap text-xs ${className}`}
    >
      {preparing ? (
        <Loader2 size={13} className="animate-spin" aria-hidden />
      ) : speaking ? (
        <Square size={13} aria-hidden />
      ) : (
        <Volume2 size={14} aria-hidden />
      )}
      <span>{preparing ? "Preparing…" : speaking ? "Stop" : "Listen"}</span>
      <span className="sr-only">{preparing ? ` preparing ${what}` : speaking ? ` reading ${what}` : ` to ${what}`}</span>
    </button>
  );
}
