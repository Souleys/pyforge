import type { LevelMeta } from "./curriculum/types";
import type { ThemeId } from "./themes";

export type PreferencesView = {
  dailyGoalMinutes: number;
  pace: "relaxed" | "steady" | "intense";
  reminders: boolean;
  explanationStyle: "simple" | "analogy" | "step" | "technical" | "examples";
  difficulty: "gentle" | "adaptive" | "challenging";
  sessionMinutes: number;
  theme: ThemeId;
  /** Voice URI for read-aloud, or "" for the automatic best voice. */
  readAloudVoice: string;
  /** Read-aloud speed, 0.5 to 2 (default 1). */
  readAloudRate: number;
  streakFreezes: number;
};

export type LessonStepState = {
  explain?: boolean;
  examples?: Record<string, boolean>;
  guided?: { solved: boolean; hintsUsed: number; solutionViewed: boolean; attempts: number };
  independent?: { solved: boolean; hintsUsed: number; solutionViewed: boolean; attempts: number };
  remediationViewed?: boolean;
  quizBest?: number;
  quizAttempts?: number;
};

export type LessonProgressView = {
  lessonId: string;
  steps: LessonStepState;
  mastery: number;
  bestQuiz: number;
  attempts: number;
  timeSpent: number;
  completed: boolean;
  completedAt: number | null;
  unlocked: boolean;
  lockReasons: string[];
  status: "locked" | "available" | "in_progress" | "completed";
  lastCode?: string;
};

export type QuestView = {
  id: string;
  kind: "daily" | "weekly" | "side";
  title: string;
  description: string;
  target: number;
  progress: number;
  xp: number;
  claimed: boolean;
  complete: boolean;
  expiresAt: number;
  meta: Record<string, unknown>;
};

export type AchievementDefView = {
  id: string;
  title: string;
  description: string;
  icon: string;
  tier: "bronze" | "silver" | "gold" | "platinum";
};

export type AchievementView = AchievementDefView & { unlocked: boolean; unlockedAt: number | null };

export type ProjectProgressView = {
  projectId: string;
  milestones: string[];
  /** Indexes into the project's requirements list that the learner verified. */
  requirements: number[];
  evaluation: string[];
  repoUrl: string;
  notes: string;
  status: "not_started" | "in_progress" | "completed";
  startedAt: number | null;
  completedAt: number | null;
  unlocked: boolean;
  /** 0-100: evaluation score if completed. */
  score: number;
};

export type BossAttemptView = {
  bossId: string;
  passed: boolean;
  score: number;
  bestScore: number;
  attempts: number;
};

export type ReviewView = {
  lessonId: string;
  title: string;
  dueAt: number;
  intervalDays: number;
  reps: number;
};

export type RankView = {
  index: number;
  name: string;
  minXp: number;
  nextXp: number | null;
};

export type CareerComponent = {
  key: string;
  label: string;
  score: number;
  max: number;
  detail: string;
};

export type CareerView = {
  readiness: number;
  tier: string;
  summary: string;
  components: CareerComponent[];
  strengths: string[];
  weaknesses: string[];
  jobTitles: { title: string; fit: number; reason: string }[];
  portfolioImprovements: string[];
  interviewReadiness: number;
  interviewsCompleted: number;
  bestInterviewScore: number;
  demonstratedSkills: { skill: string; evidence: string; level: number }[];
  evidenceCount: {
    lessonsCompleted: number;
    independentSolved: number;
    projectsCompleted: number;
    capstonesCompleted: number;
    bossesPassed: number;
    quizzesPassed: number;
  };
};

export type StateView = {
  user: { id: string; name: string; email: string; createdAt: number; emailVerified: boolean };
  prefs: PreferencesView;
  xp: number;
  rank: RankView;
  streak: number;
  longestStreak: number;
  activeToday: boolean;
  minutesToday: number;
  totalMinutes: number;
  lessonsCompleted: number;
  totalLessons: number;
  totalCoreLessons: number;
  projectsCompleted: number;
  totalProjects: number;
  capstonesCompleted: number;
  bossesPassed: number;
  totalBosses: number;
  quizzesPassed: number;
  overallProgress: number;
  levels: (LevelMeta & {
    lessonCount: number;
    completedCount: number;
    masteryAvg: number;
    unlocked: boolean;
    bossPassed: boolean;
  })[];
  lessons: Record<string, LessonProgressView>;
  nextLesson: { id: string; title: string; level: number; levelTitle: string; reason: string } | null;
  dueReviews: ReviewView[];
  reviewSchedule: ReviewView[];
  projects: Record<string, ProjectProgressView>;
  quests: QuestView[];
  achievements: AchievementView[];
  recentAchievements: (AchievementView & { unlockedAt: number })[];
  activity: { day: string; seconds: number; xp: number }[];
  xpByDay: { day: string; xp: number }[];
  xpLog: { amount: number; reason: string; createdAt: number }[];
  masteryByConcept: { concept: string; mastery: number; lessonId: string; lessonTitle: string }[];
  career: CareerView;
  sideQuests: { id: string; solved: boolean }[];
  interviews: { id: string; role: string; score: number; completedAt: number | null }[];
  hasReport: boolean;
  lastReportAt: number | null;
  catalog: {
    lessons: { id: string; level: number; order: number; title: string; tagline: string; minutes: number; xp: number; concepts: string[]; prerequisites: string[] }[];
    projects: { id: string; level: number; title: string; tagline: string; kind: "level" | "capstone"; hours: number; xp: number; difficulty: number; skills: string[]; requires: string[]; milestoneCount: number; requirementCount: number }[];
    bosses: { id: string; level: number; title: string; description: string; timeLimitMinutes: number; flavour: string; xp: number; quizCount: number; passPercent: number; requires: string[] }[];
    sides: { id: string; title: string; tagline: string; kind: "debug" | "scenario"; difficulty: number; xp: number; relatedLesson: string }[];
  };
  dueMistakes: { id: string; lessonId: string; kind: string; itemId: string; prompt: string; dueAt: number }[];
  streakFreezes: number;
  portfolioSlug: string;
  portfolioPublic: boolean;
  placementLevel: number;
  onboardingDone: boolean;
};

export type EventResult = {
  ok: boolean;
  xpAwarded: number;
  xpReasons: string[];
  newAchievements: string[];
  message?: string;
  lessonCompleted?: boolean;
  mastery?: number;
  passed?: boolean;
  grade?: Record<string, unknown>;
};
