import type { QuizQuestion } from "./curriculum/types";

export function normaliseAnswer(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[.!?;]+$/g, "")
    .replace(/\s+/g, " ");
}

export function gradeQuestion(q: QuizQuestion, raw: string): boolean {
  if (q.type === "short") {
    const norm = normaliseAnswer(raw);
    return q.accepted.some((a) => normaliseAnswer(a) === norm);
  }
  return raw === String(q.answer);
}

export type QuizGradeItem = {
  id: string;
  correct: boolean;
  explain: string;
  accepted?: string[];
  answer?: number;
};

export function gradeQuiz(questions: QuizQuestion[], answers: Record<string, string> | string[]): {
  score: number;
  total: number;
  items: QuizGradeItem[];
} {
  const list = Array.isArray(answers)
    ? Object.fromEntries(questions.map((q, i) => [q.id, answers[i] ?? ""]))
    : answers;
  const items = questions.map((q) => {
    const correct = gradeQuestion(q, String(list[q.id] ?? ""));
    const item: QuizGradeItem = { id: q.id, correct, explain: q.explain };
    if (q.type === "short") item.accepted = q.accepted.slice(0, 3);
    else item.answer = q.answer;
    return item;
  });
  return { score: items.filter((i) => i.correct).length, total: questions.length, items };
}
