// Recall tasks for spaced review. Each completed lesson gets a short coding
// task that is different from the original quiz, plus optional fill-in blanks.
import type { Exercise, Lesson } from "./types";
import { LESSON_MAP } from "./index";

export type RecallBlank = {
  id: string;
  prompt: string;
  code: string;
  accepted: string[];
};

export type RecallSet = {
  lessonId: string;
  coding: Exercise;
  blanks: RecallBlank[];
};

function codingFromLesson(lesson: Lesson): Exercise {
  // A shorter recall version of the independent exercise: same skill, fewer checks.
  const visible = lesson.independent.tests.filter((t) => !t.hidden).slice(0, 2);
  const hidden = lesson.independent.tests.filter((t) => t.hidden).slice(0, 1);
  const tests = [...visible, ...hidden];
  return {
    kind: lesson.independent.kind,
    prompt: `Recall: without looking back at the lesson, ${lesson.independent.prompt}`,
    requirements: lesson.independent.requirements.slice(0, 3),
    starter: lesson.independent.starter,
    solution: lesson.independent.solution,
    hints: lesson.independent.hints.slice(0, 2),
    tests: tests.length ? tests : lesson.independent.tests,
    sampleInput: lesson.independent.sampleInput,
    sampleOutput: lesson.independent.sampleOutput,
  };
}

function blanksFromLesson(lesson: Lesson): RecallBlank[] {
  const example = lesson.examples.find((ex) => (ex.language ?? "python") === "python") ?? lesson.examples[0];
  const lines = (example?.code ?? "print('ok')").split("\n").filter((l) => l.trim() && !l.trim().startsWith("#"));
  const target = lines[0] ?? "print('ok')";
  const token = target.match(/[A-Za-z_][A-Za-z0-9_]*/)?.[0] ?? "print";
  return [
    {
      id: `${lesson.id}-blank-1`,
      prompt: `Fill in the missing name so this line from ${lesson.title} is valid.`,
      code: target.replace(token, "____"),
      accepted: [token],
    },
  ];
}

export function recallForLesson(lessonId: string): RecallSet | null {
  const lesson = LESSON_MAP[lessonId];
  if (!lesson) return null;
  return { lessonId, coding: codingFromLesson(lesson), blanks: blanksFromLesson(lesson) };
}

export function publicRecall(lessonId: string) {
  const recall = recallForLesson(lessonId);
  if (!recall) return null;
  return {
    lessonId,
    blanks: recall.blanks.map((b) => ({ id: b.id, prompt: b.prompt, code: b.code })),
    coding: {
      kind: recall.coding.kind,
      prompt: recall.coding.prompt,
      requirements: recall.coding.requirements,
      starter: recall.coding.starter,
      hints: recall.coding.hints,
      sampleInput: recall.coding.sampleInput,
      sampleOutput: recall.coding.sampleOutput,
      tests: recall.coding.tests.filter((t) => !t.hidden).map((t) => ({
        name: t.name,
        hidden: false,
        input: t.input,
        expectedOutput: t.expectedOutput,
      })),
      hiddenCount: recall.coding.tests.filter((t) => t.hidden).length,
      checkCount: recall.coding.tests.length,
    },
  };
}
