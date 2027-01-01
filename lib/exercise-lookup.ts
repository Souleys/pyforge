import { BOSS_MAP, LESSON_MAP, SIDE_MAP } from "./curriculum";
import type { Exercise } from "./curriculum/types";
import { recallForLesson } from "./curriculum/recall";

export type ExerciseTarget =
  | { scope: "lesson"; lessonId: string; kind: "guided" | "independent" | "easier" }
  | { scope: "side"; sideId: string }
  | { scope: "boss"; bossId: string }
  | { scope: "recall"; lessonId: string }
  | { scope: "project"; projectId: string };

export function findExercise(target: ExerciseTarget): Exercise | null {
  if (target.scope === "lesson") {
    const lesson = LESSON_MAP[target.lessonId];
    if (!lesson) return null;
    if (target.kind === "guided") return lesson.guided;
    if (target.kind === "independent") return lesson.independent;
    return lesson.remediation.easier;
  }
  if (target.scope === "side") return SIDE_MAP[target.sideId]?.challenge ?? null;
  if (target.scope === "boss") return BOSS_MAP[target.bossId]?.challenge ?? null;
  if (target.scope === "recall") return recallForLesson(target.lessonId)?.coding ?? null;
  return null;
}

export function solutionFor(target: ExerciseTarget): string | null {
  return findExercise(target)?.solution ?? null;
}
