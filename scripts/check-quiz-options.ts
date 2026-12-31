// Scans every lesson knowledge-check question (boss quizzes and review
// questions reuse these questions) for identical answer options.
// Prints one JSON line; exits 1 when a duplicate exists.
import { ALL_LESSONS } from "../lib/curriculum";

/**
 * The text a learner sees: whitespace and real newlines collapse to one space.
 * Letter case stays significant (for example snake_case vs UPPER_CASE names).
 */
function visible(option: string): string {
  return String(option ?? "").replace(/\s+/g, " ").trim();
}

const choiceQuestions: { id: string; level: number }[] = [];
const duplicates: string[] = [];

for (const lesson of ALL_LESSONS) {
  for (const q of lesson.quiz) {
    if (!("options" in q) || !Array.isArray(q.options)) continue;
    const id = `${lesson.id}/${q.id}`;
    choiceQuestions.push({ id, level: lesson.level });
    const seen = new Map<string, number>();
    q.options.forEach((option, index) => {
      const key = visible(option);
      if (seen.has(key)) {
        duplicates.push(`${id}: option ${(seen.get(key) ?? 0) + 1} and option ${index + 1} are identical (${JSON.stringify(option)})`);
      } else {
        seen.set(key, index);
      }
    });
  }
}

const levels = Array.from(new Set(choiceQuestions.map((q) => q.level))).sort((a, b) => a - b);
console.log(JSON.stringify({ questions: choiceQuestions.length, levels, duplicates }));
process.exit(duplicates.length === 0 ? 0 : 1);
