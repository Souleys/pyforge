// Helpers for the free, browser-based "read aloud" feature (Web Speech API).
// No network service and no API key are used here.

import type { Lesson, QuizQuestion } from "./curriculum/types";

/** Reading speeds offered in preferences. */
export const SPEECH_RATES = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2] as const;
export const DEFAULT_SPEECH_RATE = 1;

/** Clamp a saved or requested speed to 0.5x–2x, snapped to a 0.25 step. */
export function clampSpeechRate(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return DEFAULT_SPEECH_RATE;
  const clamped = Math.min(2, Math.max(0.5, n));
  return Math.round(clamped * 4) / 4;
}

/** True when the browser has the Web Speech API objects at all. */
export function speechSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.speechSynthesis !== "undefined" &&
    typeof window.SpeechSynthesisUtterance !== "undefined"
  );
}

const NATURAL_VOICE = /natural|neural|premium|enhanced|siri|google|wavenet|studio/i;
const PLAIN_VOICE = /espeak|festival|compact|robot|novice/i;

function languageScore(voiceLang: string, targetLang: string): number {
  const l = String(voiceLang || "").toLowerCase().replace(/_/g, "-");
  const t = (targetLang || "").toLowerCase().replace(/_/g, "-");
  if (!l) return 0;
  if (l === t) return 100;
  const lp = l.split("-")[0];
  const tp = t.split("-")[0];
  if (lp === tp) return 70;
  // The lesson text is English, so an English voice is the best fallback.
  if (lp === "en") return 45;
  return 0;
}

/**
 * Pick the best default voice automatically: the user's language first, then a
 * natural-sounding voice over a plain system voice, then a local voice.
 */
export function pickBestVoice(voices: SpeechSynthesisVoice[], userLang?: string): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;
  const target = (userLang || "en-US").trim() || "en-US";
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -Infinity;
  for (const voice of voices) {
    let score = languageScore(voice.lang, target);
    const name = voice.name || "";
    if (NATURAL_VOICE.test(name)) score += 40;
    if (voice.localService) score += 25;
    if (PLAIN_VOICE.test(name)) score -= 30;
    if (voice.default) score += 3;
    if (score > bestScore) {
      bestScore = score;
      best = voice;
    }
  }
  return best;
}

/** Use the saved voice when it exists in this browser, otherwise pick the best default. */
export function resolveVoice(voices: SpeechSynthesisVoice[], voiceURI: string | undefined, userLang?: string): SpeechSynthesisVoice | null {
  if (voiceURI) {
    const saved = voices.find((v) => v.voiceURI === voiceURI);
    if (saved) return saved;
  }
  return pickBestVoice(voices, userLang);
}

/**
 * Turn displayed lesson/markdown text into plain words for speech.
 * Removes fenced code blocks, markdown symbols (hashtags, backticks, stars,
 * list markers, links), HTML tags and emoji.
 */
export function stripForSpeech(input: string): string {
  let text = String(input ?? "");
  // Literal "\n", real newlines and [br] become line breaks.
  text = text.replace(/\r\n/g, "\n").replace(/\\n/g, "\n").replace(/\[br\]/gi, "\n");
  // Fenced code blocks are not read out.
  text = text.replace(/```[\s\S]*?(?:```|$)/g, " ").replace(/~~~[\s\S]*?(?:~~~|$)/g, " ");
  // Images and links: keep the label only.
  text = text.replace(/!\[([^\]]*)\]\([^)]*\)/g, " ").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
  // HTML tags.
  text = text.replace(/<\/?[a-z][^>]*>/gi, " ");
  // Inline code: keep the words, drop the backticks.
  text = text.replace(/`([^`]*)`/g, "$1").replace(/`/g, "");
  // Headings, blockquotes, list markers and horizontal rules.
  text = text.replace(/^\s{0,3}#{1,6}\s+/gm, "").replace(/^\s{0,3}>\s?/gm, "");
  text = text.replace(/^\s{0,3}(?:[-*+•]|\d+[.)])\s+/gm, "");
  text = text.replace(/^\s*([-*_]\s*){3,}$/gm, " ");
  // Table pipes.
  text = text.replace(/\|/g, " ");
  // Bold, italic, strike-through markers.
  text = text.replace(/\*\*|__|~~|\*/g, "");
  // Any remaining markdown symbols that should not be spoken as words.
  text = text.replace(/[#~^]/g, " ");
  // Emoji, pictographs, flags, variation selectors and common dingbats.
  text = text.replace(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/gu, " ");
  text = text.replace(/[\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}\u{20E3}\u2713\u2714\u2717\u2718]/gu, " ");
  // Read arrows as words.
  text = text.replace(/→/g, " to ");
  // Line breaks become sentence pauses so paragraphs do not run together.
  text = text.replace(/[ \t\f\v]*\n+[ \t\f\v]*/g, ". ");
  text = text.replace(/\.(?:\s*\.)+/g, ".").replace(/([.!?:;])\s*\./g, "$1");
  // Collapse whitespace.
  text = text.replace(/[ \t\f\v]+/g, " ").replace(/\s+/g, " ").trim();
  return text;
}

/**
 * Split text into short chunks for the browser speech engine, keeping the
 * original order. Chunks aim to end at sentence boundaries.
 */
export function chunkForSpeech(input: string, maxLen = 180): string[] {
  const clean = stripForSpeech(input);
  if (!clean) return [];
  const sentences = clean.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) ?? [clean];
  const chunks: string[] = [];
  let current = "";
  const flush = () => {
    const t = current.trim();
    if (t) chunks.push(t);
    current = "";
  };
  const addLong = (sentence: string) => {
    let part = "";
    for (const word of sentence.split(/\s+/)) {
      if (!word) continue;
      if (part && (part + " " + word).length > maxLen) {
        chunks.push(part.trim());
        part = word;
      } else {
        part = part ? `${part} ${word}` : word;
      }
    }
    if (part.trim()) chunks.push(part.trim());
  };
  for (const raw of sentences) {
    const sentence = raw.trim();
    if (!sentence) continue;
    if (sentence.length > maxLen) {
      flush();
      addLong(sentence);
      continue;
    }
    if (current && (current + " " + sentence).length > maxLen) flush();
    current = current ? `${current} ${sentence}` : sentence;
  }
  flush();
  return chunks;
}

/** Visible text of the lesson "Explain" stage, ready to be read aloud. */
export function lessonSpeechText(lesson: Pick<Lesson, "title" | "tagline" | "objectives" | "explain" | "concepts">): string {
  const parts: string[] = [lesson.title, lesson.tagline, "What you will be able to do.", ...lesson.objectives];
  for (const block of lesson.explain) {
    parts.push(block.heading, block.body);
    if (block.analogy) parts.push("Analogy.", block.analogy);
    if (block.professional) parts.push("In professional work.", block.professional);
  }
  if (lesson.concepts.length > 0) {
    parts.push("Lesson vocabulary.", lesson.concepts.join(", "));
  }
  return parts.filter(Boolean).join("\n");
}

const OPTION_LETTERS = "ABCDEFGHIJ";

/** Question text and answer options for a quiz or boss question. Code blocks are not read. */
export function quizQuestionSpeechText(question: QuizQuestion, index: number): string {
  const parts: string[] = [`Question ${index + 1}.`, question.prompt];
  if ("options" in question && Array.isArray(question.options)) {
    question.options.forEach((option, i) => {
      parts.push(`Option ${OPTION_LETTERS[i] ?? String(i + 1)}: ${option}`);
    });
  } else if (question.type === "short") {
    parts.push("Type your answer.");
  }
  return parts.join("\n");
}
