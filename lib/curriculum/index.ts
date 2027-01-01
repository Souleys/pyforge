import type { Lesson, LevelMeta } from "./types";
import { LEVELS, LEVEL_MAP } from "./levels";
import { level1Lessons } from "./level1";
import { level2Lessons } from "./level2";
import { level3Lessons } from "./level3";
import { level4Lessons } from "./level4";
import { level5Lessons } from "./level5";
import { level6Lessons } from "./level6";
import { level7Lessons } from "./level7";
import { level8Lessons } from "./level8";
import { level9Lessons } from "./level9";
import { level10Lessons } from "./level10";
import { level12Lessons } from "./level12";
import { extraLessons } from "./level-extra";
import { extraLessonsMore } from "./level-extra-more";
import { extraLessonsRest } from "./level-extra-rest";

export { LEVELS, LEVEL_MAP };
export { PROJECTS, PROJECT_MAP, buildProject } from "./projects";
export { BOSSES, BOSS_MAP } from "./bosses";
export { SIDE_QUESTS, SIDE_MAP } from "./side";
export { SPECIALIZATIONS } from "./specializations";
export { INTERVIEW_QUESTIONS, INTERVIEW_ROLES } from "./interviews";

export const ALL_LESSONS: Lesson[] = [
  ...level1Lessons,
  ...level2Lessons,
  ...level3Lessons,
  ...level4Lessons,
  ...level5Lessons,
  ...level6Lessons,
  ...level7Lessons,
  ...level8Lessons,
  ...level9Lessons,
  ...level10Lessons,
  ...level12Lessons,
  ...extraLessons,
  ...extraLessonsMore,
  ...extraLessonsRest,
].sort((a, b) => (a.level === b.level ? a.order - b.order : a.level - b.level));

export const LESSON_MAP: Record<string, Lesson> = Object.fromEntries(ALL_LESSONS.map((l) => [l.id, l]));

/** Levels that contain lessons (all except the capstone project level 11). */
export const LESSON_LEVELS = LEVELS.filter((l) => l.id !== 11);

export function lessonsOfLevel(level: number): Lesson[] {
  return ALL_LESSONS.filter((l) => l.level === level);
}

export function lessonIndex(id: string): number {
  return ALL_LESSONS.findIndex((l) => l.id === id);
}

export function coreLessons(): Lesson[] {
  return ALL_LESSONS.filter((l) => l.level <= 10);
}

export type LevelOutline = LevelMeta & {
  lessons: { id: string; title: string; tagline: string; minutes: number; xp: number; concepts: string[] }[];
  requiresLevel: number | null;
};

export function levelOutline(): LevelOutline[] {
  return LEVELS.map((meta) => ({
    ...meta,
    requiresLevel: meta.id === 1 ? null : meta.id - 1,
    lessons: lessonsOfLevel(meta.id).map((l) => ({
      id: l.id,
      title: l.title,
      tagline: l.tagline,
      minutes: l.minutes,
      xp: l.xp,
      concepts: l.concepts,
    })),
  }));
}

export function firstLessonOfLevel(level: number): Lesson | undefined {
  return lessonsOfLevel(level)[0];
}

export function nextLessonAfter(id: string): Lesson | undefined {
  const idx = lessonIndex(id);
  return idx >= 0 ? ALL_LESSONS[idx + 1] : undefined;
}
