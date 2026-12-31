// Read-along scripts: split spoken text into sentences that match the sentence
// spans rendered on the page, so each spoken sentence can be highlighted.
// Pure helpers shared by server/client rendering and the speech engine.

import type { Lesson, QuizQuestion } from "./curriculum/types";
import { stripForSpeech } from "./speech";

/** One spoken sentence. `anchor` is true when a matching span is rendered on the page. */
export type RaSentence = { spoken: string; anchor: boolean };

/** A piece of displayed text with its spoken version. */
export type RaTextPart = { display: string; spoken: string; anchor: boolean };

/** Same normalisation as RichText: real newlines, literal "\\n" and "[br]" become newlines. */
export function normaliseReadAlongInput(input: string): string {
  return String(input ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/\\n/g, "\n")
    .replace(/\[br\]/gi, "\n");
}

/**
 * Mask inline markdown tokens (code spans and bold) so sentence splitting never
 * cuts through them. Keeps the string length identical.
 */
function maskInlineTokens(line: string): string {
  const out = line.split("");
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    for (let i = m.index; i < m.index + m[0].length; i++) out[i] = "\u0001";
  }
  return out.join("");
}

/**
 * Split one line into sentences. The returned chunks join back to the exact
 * original line (spaces between sentences stay at the end of each chunk).
 */
export function splitLineSentences(line: string): string[] {
  if (!line) return [];
  const masked = maskInlineTokens(line);
  const chunks: string[] = [];
  let start = 0;
  let i = 0;
  while (i < masked.length) {
    const ch = masked[i];
    if (ch === "." || ch === "!" || ch === "?") {
      let j = i + 1;
      while (j < masked.length && (masked[j] === "." || masked[j] === "!" || masked[j] === "?")) j++;
      while (j < masked.length && /["')\]}”’]/.test(masked[j])) j++;
      if (j >= masked.length || /\s/.test(masked[j])) {
        const before = line.slice(start, i).toLowerCase();
        const abbreviation = ch === "." && /(?:^|\s)(?:e\.g|i\.e|etc|vs|mr|mrs|ms|dr)$/.test(before);
        if (!abbreviation) {
          let k = j;
          while (k < masked.length && /\s/.test(line[k])) k++;
          chunks.push(line.slice(start, k));
          start = k;
          i = k;
          continue;
        }
      }
    }
    i++;
  }
  if (start < line.length) chunks.push(line.slice(start));
  return chunks.filter((c) => c.length > 0);
}

function partFromChunk(chunk: string, prefix = ""): RaTextPart {
  const spoken = stripForSpeech(chunk).trim();
  return {
    display: chunk,
    spoken: spoken ? `${prefix}${spoken}` : "",
    anchor: spoken.length > 0,
  };
}

/**
 * Split rich text (the same markdown-lite that RichText renders) into sentence
 * parts, in display order. List markers are dropped from the display chunks
 * because list items render the marker separately.
 */
export function splitRichSentences(raw: string): RaTextPart[] {
  const norm = normaliseReadAlongInput(raw);
  const parts: RaTextPart[] = [];
  const blocks = norm.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  for (const block of blocks) {
    const lines = block.split("\n");
    const isList = lines.every((l) => /^\s*([-*]|\d+\.)\s+/.test(l));
    for (const line of lines) {
      const content = isList ? line.replace(/^\s*([-*]|\d+\.)\s+/, "") : line;
      for (const chunk of splitLineSentences(content)) parts.push(partFromChunk(chunk));
    }
  }
  return parts;
}

/** Split single-line rich text (title, tagline, headings) into sentence parts. */
export function splitInlineSentences(raw: string): RaTextPart[] {
  const norm = normaliseReadAlongInput(raw).replace(/\s*\n+\s*/g, " ");
  return splitLineSentences(norm).map((chunk) => partFromChunk(chunk));
}

/** Split a plain option (no markdown rendering) into sentence parts, one per real line. */
export function splitPlainOptionSentences(raw: string, prefix = ""): RaTextPart[] {
  const lines = String(raw ?? "").split(/\r?\n/);
  const parts: RaTextPart[] = [];
  let first = true;
  for (const line of lines) {
    for (const chunk of splitLineSentences(line)) {
      const part = partFromChunk(chunk, first && chunk.trim() ? prefix : "");
      if (part.spoken) first = false;
      parts.push(part);
    }
  }
  return parts;
}

const OPTION_LETTERS = "ABCDEFGHIJ";

/** Sentence script for the lesson Explain stage, in the same order as it is shown. */
export function lessonRaScript(
  lesson: Pick<Lesson, "title" | "tagline" | "objectives" | "explain" | "concepts">
): RaSentence[] {
  const out: RaSentence[] = [];
  const addParts = (parts: RaTextPart[]) => {
    for (const p of parts) if (p.spoken) out.push({ spoken: p.spoken, anchor: p.anchor });
  };
  addParts(splitInlineSentences(lesson.title));
  addParts(splitInlineSentences(lesson.tagline));
  // Visible heading "What you will be able to do".
  if (stripForSpeech("What you will be able to do").trim()) out.push({ spoken: "What you will be able to do.", anchor: true });
  for (const objective of lesson.objectives) addParts(splitRichSentences(objective));
  for (const block of lesson.explain) {
    addParts(splitInlineSentences(block.heading));
    addParts(splitRichSentences(block.body));
    if (block.analogy) {
      out.push({ spoken: "Analogy.", anchor: true });
      addParts(splitRichSentences(block.analogy));
    }
    if (block.professional) {
      out.push({ spoken: "In professional work.", anchor: true });
      addParts(splitRichSentences(block.professional));
    }
  }
  const vocab = stripForSpeech(lesson.concepts.join(", ")).trim();
  if (vocab) {
    out.push({ spoken: "Lesson vocabulary.", anchor: true });
    out.push({ spoken: vocab, anchor: true });
  }
  return out;
}

/** Sentence script for one quiz question: intro, prompt sentences, then each option. */
export function quizQuestionRaScript(question: QuizQuestion, index: number): RaSentence[] {
  const out: RaSentence[] = [];
  out.push({ spoken: `Question ${index + 1}.`, anchor: false });
  for (const p of splitRichSentences(question.prompt)) {
    if (p.spoken) out.push({ spoken: p.spoken, anchor: p.anchor });
  }
  if ("options" in question && Array.isArray(question.options)) {
    question.options.forEach((option, i) => {
      const letter = OPTION_LETTERS[i] ?? String(i + 1);
      const parts = splitPlainOptionSentences(option);
      let firstSpoken = true;
      for (const part of parts) {
        if (!part.spoken) continue;
        const prefix = firstSpoken ? `Option ${letter}: ` : "";
        firstSpoken = false;
        out.push({ spoken: `${prefix}${part.spoken}`, anchor: part.anchor });
      }
    });
  } else if (question.type === "short") {
    out.push({ spoken: "Type your answer.", anchor: false });
  }
  return out;
}

/** True when two option texts are identical after trimming. */
export function identicalOptions(options: string[]): boolean {
  const seen = new Set<string>();
  for (const option of options) {
    const key = String(option).trim();
    if (seen.has(key)) return true;
    seen.add(key);
  }
  return false;
}
