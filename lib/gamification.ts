import type { AchievementDefView, RankView } from "./types";

export const RANKS: { name: string; minXp: number }[] = [
  { name: "Python Recruit", minXp: 0 },
  { name: "Code Apprentice", minXp: 200 },
  { name: "Junior Coder", minXp: 600 },
  { name: "Python Explorer", minXp: 1200 },
  { name: "Developer in Training", minXp: 2200 },
  { name: "Software Developer", minXp: 3800 },
  { name: "Advanced Developer", minXp: 6000 },
  { name: "Python Specialist", minXp: 9000 },
  { name: "Professional Developer", minXp: 13000 },
  { name: "Career Ready", minXp: 18000 },
];

export const CAREER_READY_XP = 18000;

export function rankForXp(xp: number, careerQualified = false): RankView {
  let idx = 0;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) idx = i;
  }
  // The final rank must be earned through demonstrated competency, not XP alone.
  if (idx === RANKS.length - 1 && !careerQualified) idx = RANKS.length - 2;
  const next = RANKS[idx + 1] ?? null;
  return {
    index: idx + 1,
    name: RANKS[idx].name,
    minXp: RANKS[idx].minXp,
    nextXp: next ? next.minXp : null,
  };
}

export const ACHIEVEMENTS: AchievementDefView[] = [
  { id: "first_program", title: "First Program", description: "Run a Python program successfully.", icon: "play", tier: "bronze" },
  { id: "first_quiz", title: "Knowledge Checked", description: "Pass your first knowledge check.", icon: "check", tier: "bronze" },
  { id: "first_lesson", title: "Foundation Laid", description: "Complete your first full lesson.", icon: "book", tier: "bronze" },
  { id: "first_loop", title: "Loop Master", description: "Complete the for-loops lesson.", icon: "repeat", tier: "bronze" },
  { id: "first_function", title: "Function Author", description: "Complete the functions lesson.", icon: "function", tier: "bronze" },
  { id: "no_hint_solve", title: "Own Two Feet", description: "Solve an independent challenge without hints or solution.", icon: "target", tier: "silver" },
  { id: "independent_five", title: "Problem Solver", description: "Solve 5 independent challenges on your own.", icon: "puzzle", tier: "silver" },
  { id: "debugger", title: "Bug Hunter", description: "Fix a bug in a debugging challenge.", icon: "bug", tier: "silver" },
  { id: "first_project", title: "Builder", description: "Complete your first project.", icon: "folder", tier: "silver" },
  { id: "first_database", title: "Data Keeper", description: "Complete the SQLite + Python lesson.", icon: "database", tier: "silver" },
  { id: "first_api", title: "API Consumer", description: "Complete the HTTP and requests lesson.", icon: "globe", tier: "silver" },
  { id: "first_github", title: "Published", description: "Publish a project with a GitHub repository link.", icon: "github", tier: "silver" },
  { id: "first_tests", title: "Test Writer", description: "Complete the pytest lesson.", icon: "flask", tier: "silver" },
  { id: "boss_slayer", title: "Boss Slayer", description: "Defeat your first boss assessment.", icon: "swords", tier: "gold" },
  { id: "boss_three", title: "Gauntlet Runner", description: "Defeat 3 boss assessments.", icon: "shield", tier: "gold" },
  { id: "level_five", title: "Intermediate", description: "Complete all lessons in Levels 1–5.", icon: "layers", tier: "gold" },
  { id: "streak_3", title: "Warming Up", description: "Learn for 3 days in a row.", icon: "flame", tier: "bronze" },
  { id: "streak_7", title: "Consistent", description: "Learn for 7 days in a row.", icon: "flame", tier: "silver" },
  { id: "streak_30", title: "Unstoppable", description: "Learn for 30 days in a row.", icon: "flame", tier: "platinum" },
  { id: "xp_1000", title: "Thousand Club", description: "Earn 1,000 XP.", icon: "zap", tier: "silver" },
  { id: "xp_5000", title: "Veteran", description: "Earn 5,000 XP.", icon: "zap", tier: "gold" },
  { id: "first_capstone", title: "Major Application", description: "Complete your first Level 11 capstone project.", icon: "rocket", tier: "gold" },
  { id: "first_interview", title: "Interview Debut", description: "Complete a mock technical interview.", icon: "mic", tier: "gold" },
  { id: "interview_ace", title: "Strong Signal", description: "Score 80+ in a mock interview.", icon: "mic", tier: "platinum" },
  { id: "report_ready", title: "Career Report", description: "Generate a career-readiness report.", icon: "award", tier: "gold" },
  { id: "all_core", title: "Core Complete", description: "Complete every core lesson in Levels 1–10.", icon: "trophy", tier: "platinum" },
];

export const ACHIEVEMENT_MAP: Record<string, AchievementDefView> = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a])
);

export const XP = {
  EXPLAIN: 5,
  EXAMPLE: 5,
  GUIDED: 15,
  INDEPENDENT: 30,
  INDEPENDENT_NO_HINT_BONUS: 5,
  INDEPENDENT_SOLUTION_VIEWED: 10,
  REVISIT: 5,
  REVIEW: 10,
  SIDE_QUEST: 25,
};

export const MASTERY = {
  QUIZ_PASS: 70,
  MASTERY_PASS: 70,
};

export function guidedXp(hintsUsed: number, solutionViewed: boolean): number {
  if (solutionViewed) return 6;
  if (hintsUsed <= 0) return 15;
  if (hintsUsed === 1) return 12;
  return 10;
}

export function independentXp(hintsUsed: number, solutionViewed: boolean): number {
  if (solutionViewed) return XP.INDEPENDENT_SOLUTION_VIEWED;
  if (hintsUsed <= 0) return XP.INDEPENDENT + XP.INDEPENDENT_NO_HINT_BONUS;
  if (hintsUsed === 1) return 25;
  if (hintsUsed === 2) return 21;
  return 18;
}

export function computeMastery(input: {
  steps: {
    explain?: boolean;
    examples?: Record<string, boolean>;
    guided?: { solved: boolean; hintsUsed: number; solutionViewed: boolean; attempts?: number };
    independent?: { solved: boolean; hintsUsed: number; solutionViewed: boolean; attempts?: number };
    quizBest?: number;
  };
  exampleCount: number;
  quizCount: number;
}): number {
  const { steps, exampleCount, quizCount } = input;
  let score = 0;
  if (steps.explain) score += 4;
  const ran = Object.values(steps.examples ?? {}).filter(Boolean).length;
  if (exampleCount > 0) score += Math.round((Math.min(ran, exampleCount) / exampleCount) * 6);
  const g = steps.guided;
  if (g?.solved) {
    score += g.solutionViewed ? 12 : Math.max(8, 25 - 4 * g.hintsUsed);
  } else if ((g?.attempts ?? 0) > 0) {
    score += 5;
  }
  const ind = steps.independent;
  if (ind?.solved) {
    score += ind.solutionViewed ? 15 : Math.max(15, 35 - 5 * ind.hintsUsed);
  } else if ((ind?.attempts ?? 0) > 0) {
    score += 6;
  }
  const quizPct = quizCount > 0 ? (steps.quizBest ?? 0) : 100;
  score += Math.round((quizPct / 100) * 30);
  return Math.max(0, Math.min(100, score));
}

export function masteryLabel(m: number): string {
  if (m >= 90) return "Mastered";
  if (m >= 70) return "Competent";
  if (m >= 40) return "Developing";
  if (m > 0) return "Starting";
  return "Not started";
}

export function streakFromDays(days: string[], today: string, yesterday: string): number {
  const set = new Set(days);
  let cursor = set.has(today) ? today : yesterday;
  if (!set.has(cursor)) return 0;
  let streak = 0;
  // Walk backwards from the cursor day.
  const d = new Date(cursor + "T12:00:00");
  while (set.has(dayStr(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function longestStreakFromDays(days: string[]): number {
  const sorted = [...new Set(days)].sort();
  let best = 0;
  let cur = 0;
  let prev: number | null = null;
  for (const d of sorted) {
    const t = new Date(d + "T12:00:00").getTime();
    if (prev !== null && Math.round((t - prev) / 86400000) === 1) cur++;
    else cur = 1;
    best = Math.max(best, cur);
    prev = t;
  }
  return best;
}

function dayStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const FACT_LEVELS = ["recall", "understand", "apply", "analyze", "evaluate"];
