// Client-safe views of curriculum. Answers, hidden tests and solutions stay off these objects.
import type { Boss, Exercise, Lesson, QuizQuestion, SideQuest, TestCase } from "./curriculum/types";
import { ALL_LESSONS, BOSSES, LESSON_MAP, PROJECTS, SIDE_QUESTS, SPECIALIZATIONS } from "./curriculum";
import { LEVELS } from "./curriculum/levels";

export type PublicTest = {
  name: string;
  hidden: boolean;
  input?: string;
  expectedOutput?: string;
};

export type PublicExercise = {
  kind: "io" | "tests";
  prompt: string;
  requirements: string[];
  starter: string;
  hints: string[];
  sampleInput?: string;
  sampleOutput?: string;
  tests: PublicTest[];
  hiddenCount: number;
  checkCount: number;
};

export type PublicQuizQuestion = {
  id: string;
  type: QuizQuestion["type"];
  prompt: string;
  code?: string;
  options?: string[];
};

export type PublicLesson = {
  id: string;
  level: number;
  order: number;
  title: string;
  tagline: string;
  minutes: number;
  xp: number;
  concepts: string[];
  prerequisites: string[];
  objectives: string[];
  connectsFrom: string;
  explain: Lesson["explain"];
  examples: Lesson["examples"];
  guided: PublicExercise;
  independent: PublicExercise;
  quiz: PublicQuizQuestion[];
  remediation: {
    signs: string[];
    analogy: string;
    steps: string[];
    explainAgain: string;
    easier: PublicExercise;
  };
  recap: string[];
  nextUp: string;
  jobContext: string;
  nextLessonId: string | null;
  index: number;
  total: number;
};

function publicTests(tests: TestCase[]): PublicTest[] {
  return tests
    .filter((t) => !t.hidden)
    .map((t) => ({
      name: t.name,
      hidden: false,
      input: t.input,
      expectedOutput: t.expectedOutput,
    }));
}

export function toPublicExercise(ex: Exercise): PublicExercise {
  return {
    kind: ex.kind,
    prompt: ex.prompt,
    requirements: ex.requirements,
    starter: ex.starter,
    hints: ex.hints,
    sampleInput: ex.sampleInput,
    sampleOutput: ex.sampleOutput,
    tests: publicTests(ex.tests),
    hiddenCount: ex.tests.filter((t) => t.hidden).length,
    checkCount: ex.tests.length,
  };
}

export function toPublicQuiz(questions: QuizQuestion[]): PublicQuizQuestion[] {
  return questions.map((q) => ({
    id: q.id,
    type: q.type,
    prompt: q.prompt,
    code: q.code,
    options: q.type === "short" ? undefined : q.options,
  }));
}

export function toPublicLesson(lesson: Lesson): PublicLesson {
  const index = ALL_LESSONS.findIndex((l) => l.id === lesson.id);
  const next = index >= 0 ? ALL_LESSONS[index + 1] : undefined;
  return {
    id: lesson.id,
    level: lesson.level,
    order: lesson.order,
    title: lesson.title,
    tagline: lesson.tagline,
    minutes: lesson.minutes,
    xp: lesson.xp,
    concepts: lesson.concepts,
    prerequisites: lesson.prerequisites,
    objectives: lesson.objectives,
    connectsFrom: lesson.connectsFrom,
    explain: lesson.explain,
    examples: lesson.examples,
    guided: toPublicExercise(lesson.guided),
    independent: toPublicExercise(lesson.independent),
    quiz: toPublicQuiz(lesson.quiz),
    remediation: {
      signs: lesson.remediation.signs,
      analogy: lesson.remediation.analogy,
      steps: lesson.remediation.steps,
      explainAgain: lesson.remediation.explainAgain,
      easier: toPublicExercise(lesson.remediation.easier),
    },
    recap: lesson.recap,
    nextUp: lesson.nextUp,
    jobContext: lesson.jobContext,
    nextLessonId: next?.id ?? null,
    index,
    total: ALL_LESSONS.length,
  };
}

export function publicLessonById(id: string): PublicLesson | null {
  const lesson = LESSON_MAP[id];
  return lesson ? toPublicLesson(lesson) : null;
}

export function catalogPayload() {
  return {
    levels: LEVELS,
    lessons: ALL_LESSONS.map((l) => ({
      id: l.id,
      level: l.level,
      order: l.order,
      title: l.title,
      tagline: l.tagline,
      minutes: l.minutes,
      xp: l.xp,
      concepts: l.concepts,
      prerequisites: l.prerequisites,
    })),
    projects: PROJECTS.map((p) => ({
      id: p.id,
      level: p.level,
      title: p.title,
      tagline: p.tagline,
      kind: p.kind,
      hours: p.hours,
      xp: p.xp,
      difficulty: p.difficulty,
      skills: p.skills,
      requires: p.requires,
      milestoneCount: p.milestones.length,
      requirementCount: p.requirements.length,
    })),
    bosses: BOSSES.map((b: Boss) => ({
      id: b.id,
      level: b.level,
      title: b.title,
      description: b.description,
      timeLimitMinutes: b.timeLimitMinutes,
      flavour: b.flavour,
      xp: b.xp,
      quizCount: b.quizCount,
      passPercent: b.passPercent,
      requires: b.requires,
    })),
    sides: SIDE_QUESTS.map((s: SideQuest) => ({
      id: s.id,
      title: s.title,
      tagline: s.tagline,
      kind: s.kind,
      difficulty: s.difficulty,
      xp: s.xp,
      relatedLesson: s.relatedLesson,
    })),
    specializations: SPECIALIZATIONS,
  };
}
