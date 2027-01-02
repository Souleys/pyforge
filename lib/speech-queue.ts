// Pure helpers for sentence-by-sentence speech requests (Gemini natural voice).
// One request is made per sentence, in order, and the client keeps the next
// one or two sentences ready while the current sentence plays.
import type { RaSentence } from "./readalong";

export type SpeechItem = { sentenceIndex: number; text: string };

/** Trim and collapse whitespace so request text and cache keys are stable. */
export function normalizeSpeechText(text: string): string {
  return String(text ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Spoken sentences in script order, with their index in the read-along script. */
export function sentenceSpeechItems(script: RaSentence[]): SpeechItem[] {
  const items: SpeechItem[] = [];
  script.forEach((sentence, sentenceIndex) => {
    const text = normalizeSpeechText(sentence.spoken);
    if (text) items.push({ sentenceIndex, text });
  });
  return items;
}

/** Short stable hash (FNV-1a) used for the browser cache key. */
export function hashSpeechText(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `${(h >>> 0).toString(36)}-${text.length}`;
}

/** Cache key: one entry per voice and per sentence text. */
export function speechCacheKey(voice: string, text: string): string {
  return `${voice}:${hashSpeechText(normalizeSpeechText(text))}`;
}

export type PlaybackChunk = { sentenceIndex: number; text: string };

/**
 * Kokoro playback units stay one sentence each. A short first sentence lets
 * audio start quickly, and the player generates the next sentences while the
 * current one plays. Merging sentences made each generation slower than the
 * audio already queued, which opened longer gaps.
 */
export function kokoroPlaybackChunks(script: RaSentence[]): PlaybackChunk[] {
  return sentenceSpeechItems(script);
}

/** Which sentence indexes to prefetch while `currentIndex` is playing. */
export function prefetchTargets(currentIndex: number, total: number, ahead = 2): number[] {
  const targets: number[] = [];
  for (let i = 1; i <= ahead; i++) {
    const index = currentIndex + i;
    if (index >= 0 && index < total) targets.push(index);
  }
  return targets;
}
