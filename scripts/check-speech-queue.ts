// Checks the sentence-by-sentence speech queue helpers: order, prefetch window
// and per-sentence/per-voice cache keys. Prints one JSON line; exits 1 on failure.
import { ALL_LESSONS, LESSON_MAP } from "../lib/curriculum";
import { lessonRaScript, quizQuestionRaScript } from "../lib/readalong";
import { prefetchTargets, sentenceSpeechItems, speechCacheKey } from "../lib/speech-queue";

const problems: string[] = [];
const lesson = LESSON_MAP["l1-1"];
const lessonScript = lessonRaScript(lesson);
const lessonItems = sentenceSpeechItems(lessonScript);

function check(ok: boolean, message: string) {
  if (!ok) problems.push(message);
}

// 1. Lesson queue order matches the script order; no empty text.
check(lessonItems.length > 20, `expected many sentences, got ${lessonItems.length}`);
let previous = -1;
for (const item of lessonItems) {
  check(item.sentenceIndex > previous, `lesson sentence index not increasing: ${item.sentenceIndex} after ${previous}`);
  check(item.text.length > 0, `empty lesson sentence text at ${item.sentenceIndex}`);
  previous = item.sentenceIndex;
}
const expected = lessonScript.map((s) => s.spoken.replace(/\s+/g, " ").trim()).filter(Boolean);
check(lessonItems.length === expected.length, `lesson item count ${lessonItems.length} != script ${expected.length}`);
check(lessonItems.every((item, i) => item.text === expected[i]), "lesson item text or order differs from script");

// 2. Quiz queue order (prompt then options).
const q = lesson.quiz[1];
const quizScript = quizQuestionRaScript(q, 1);
const quizItems = sentenceSpeechItems(quizScript);
let quizPrev = -1;
for (const item of quizItems) {
  check(item.sentenceIndex > quizPrev, `quiz sentence index not increasing at ${item.sentenceIndex}`);
  quizPrev = item.sentenceIndex;
}
check(quizItems.length >= 5, `quiz question should have prompt and option sentences, got ${quizItems.length}`);
check(quizItems[0].sentenceIndex === 0, "quiz queue should start with the first script sentence");

// 3. Prefetch window stays in order and within bounds (next 2 ahead).
check(JSON.stringify(prefetchTargets(0, 5, 2)) === "[1,2]", `prefetch from 0: ${JSON.stringify(prefetchTargets(0, 5, 2))}`);
check(JSON.stringify(prefetchTargets(2, 5, 2)) === "[3,4]", `prefetch from 2: ${JSON.stringify(prefetchTargets(2, 5, 2))}`);
check(JSON.stringify(prefetchTargets(4, 5, 2)) === "[]", `prefetch from last: ${JSON.stringify(prefetchTargets(4, 5, 2))}`);
check(JSON.stringify(prefetchTargets(0, 1, 2)) === "[]", "prefetch with one sentence must be empty");

// 4. Cache key is per sentence and per voice; whitespace changes do not make a new key.
const first = lessonItems[0].text;
const second = lessonItems[1].text;
const k1 = speechCacheKey("kore", first);
check(k1 === speechCacheKey("kore", first), "same voice and sentence must share a cache key");
check(k1 !== speechCacheKey("puck", first), "different voices must not share a cache key");
check(k1 !== speechCacheKey("kore", second), "different sentences must not share a cache key");
check(k1 === speechCacheKey("kore", `  ${first.replace(/ /, "   ")}  `), "whitespace-only differences should share a cache key");

// 5. All lessons have a non-empty ordered queue.
let totalSentences = 0;
for (const l of ALL_LESSONS) {
  const items = sentenceSpeechItems(lessonRaScript(l));
  if (items.length === 0) problems.push(`${l.id}: empty speech queue`);
  let prev = -1;
  for (const item of items) {
    if (item.sentenceIndex <= prev) problems.push(`${l.id}: sentence order broken at ${item.sentenceIndex}`);
    prev = item.sentenceIndex;
  }
  totalSentences += items.length;
}

console.log(
  JSON.stringify({
    ok: problems.length === 0,
    problems,
    lessonSentences: lessonItems.length,
    quizSentences: quizItems.length,
    totalSentences,
    prefetchAhead: 2,
  })
);
process.exit(problems.length === 0 ? 0 : 1);
