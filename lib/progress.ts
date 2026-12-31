import { getDb, nowMs, dayKey, parseJson } from "./db";
import {
  ALL_LESSONS,
  LESSON_MAP,
  LEVELS,
  PROJECTS,
  BOSSES,
  BOSS_MAP,
  SIDE_QUESTS,
  coreLessons,
  lessonsOfLevel,
} from "./curriculum";
import { ACHIEVEMENTS, ACHIEVEMENT_MAP, XP, MASTERY, computeMastery, guidedXp, independentXp, rankForXp } from "./gamification";
import { applyXp, addActivity, getXpTotal } from "./xp";
import { DEFAULT_THEME, isThemeId } from "./themes";
import { clampSpeechRate } from "./speech";
import { GEMINI_VOICE_PREFIX, parseGeminiVoice } from "./providers";
import { evaluateAchievements, streakInfo } from "./achievements";
import { listQuests } from "./quests";
import { computeCareer } from "./career";
import type {
  EventResult,
  LessonProgressView,
  LessonStepState,
  PreferencesView,
  ProjectProgressView,
  ReviewView,
  StateView,
} from "./types";

type Row = Record<string, unknown>;

export type LessonEvent =
  | { type: "explain_viewed" }
  | { type: "example_viewed"; index: number }
  | { type: "explain_again" }
  | { type: "solution_viewed"; kind: "guided" | "independent" }
  | {
      type: "guided_result" | "independent_result";
      passed: boolean;
      hintsUsed: number;
      solutionViewed: boolean;
      code?: string;
      durationSec?: number;
      passedTests?: number;
      totalTests?: number;
    }
  | { type: "quiz_result"; score: number; total: number; answers?: unknown[] };

/** A browser voice URI, a valid "gemini:<voice>" value, or "" for Auto. */
function normalizeReadAloudVoice(value: string): string {
  if (value.startsWith(GEMINI_VOICE_PREFIX) && !parseGeminiVoice(value)) return "";
  return value;
}

export function getPreferences(userId: string): PreferencesView {
  const row = getDb().prepare("SELECT * FROM preferences WHERE user_id = ?").get(userId) as Row | undefined;
  if (!row) {
    getDb().prepare("INSERT OR IGNORE INTO preferences (user_id) VALUES (?)").run(userId);
    return getPreferences(userId);
  }
  return {
    dailyGoalMinutes: Number(row.daily_goal_minutes ?? 20),
    pace: (row.pace as PreferencesView["pace"]) ?? "steady",
    reminders: Number(row.reminders ?? 1) === 1,
    explanationStyle: (row.explanation_style as PreferencesView["explanationStyle"]) ?? "simple",
    difficulty: (row.difficulty as PreferencesView["difficulty"]) ?? "adaptive",
    sessionMinutes: Number(row.session_minutes ?? 25),
    theme: isThemeId(row.theme) ? row.theme : DEFAULT_THEME,
    readAloudVoice: normalizeReadAloudVoice(typeof row.read_aloud_voice === "string" ? row.read_aloud_voice : ""),
    readAloudRate: clampSpeechRate(row.read_aloud_rate),
  };
}

export function updatePreferences(userId: string, patch: Record<string, unknown>): PreferencesView {
  const cur = getPreferences(userId);
  const next: PreferencesView = { ...cur };
  if (typeof patch.dailyGoalMinutes === "number") next.dailyGoalMinutes = Math.max(5, Math.min(240, Math.round(patch.dailyGoalMinutes)));
  if (patch.pace === "relaxed" || patch.pace === "steady" || patch.pace === "intense") next.pace = patch.pace;
  if (typeof patch.reminders === "boolean") next.reminders = patch.reminders;
  if (["simple", "analogy", "step", "technical", "examples"].includes(String(patch.explanationStyle))) {
    next.explanationStyle = patch.explanationStyle as PreferencesView["explanationStyle"];
  }
  if (patch.difficulty === "gentle" || patch.difficulty === "adaptive" || patch.difficulty === "challenging") {
    next.difficulty = patch.difficulty;
  }
  if (typeof patch.sessionMinutes === "number") next.sessionMinutes = Math.max(10, Math.min(180, Math.round(patch.sessionMinutes)));
  if (isThemeId(patch.theme)) next.theme = patch.theme;
  if (typeof patch.readAloudVoice === "string") next.readAloudVoice = normalizeReadAloudVoice(patch.readAloudVoice.trim().slice(0, 200));
  if (typeof patch.readAloudRate === "number" || (typeof patch.readAloudRate === "string" && patch.readAloudRate.trim() !== "")) {
    const rate = Number(patch.readAloudRate);
    if (Number.isFinite(rate)) next.readAloudRate = clampSpeechRate(rate);
  }
  getDb()
    .prepare(
      "UPDATE preferences SET daily_goal_minutes = ?, pace = ?, reminders = ?, explanation_style = ?, difficulty = ?, session_minutes = ?, theme = ?, read_aloud_voice = ?, read_aloud_rate = ? WHERE user_id = ?"
    )
    .run(
      next.dailyGoalMinutes,
      next.pace,
      next.reminders ? 1 : 0,
      next.explanationStyle,
      next.difficulty,
      next.sessionMinutes,
      next.theme,
      next.readAloudVoice,
      next.readAloudRate,
      userId
    );
  return next;
}

function progressRows(userId: string): Map<string, Row> {
  const rows = getDb().prepare("SELECT * FROM lesson_progress WHERE user_id = ?").all(userId) as Row[];
  return new Map(rows.map((r) => [String(r.lesson_id), r]));
}

function completedSet(userId: string): Set<string> {
  const rows = getDb().prepare("SELECT lesson_id FROM lesson_progress WHERE user_id = ? AND completed = 1").all(userId) as Row[];
  return new Set(rows.map((r) => String(r.lesson_id)));
}

function unlockFor(prereqs: string[], done: Set<string>): string[] {
  return prereqs.filter((p) => !done.has(p)).map((p) => LESSON_MAP[p]?.title ?? p);
}

function buildLessonViews(userId: string): Record<string, LessonProgressView> {
  const done = completedSet(userId);
  const rows = progressRows(userId);
  const out: Record<string, LessonProgressView> = {};
  for (const l of ALL_LESSONS) {
    const row = rows.get(l.id);
    const steps = parseJson<LessonStepState>(String(row?.steps_json ?? "{}"), {});
    const missing = unlockFor(l.prerequisites, done);
    const unlocked = missing.length === 0;
    const completed = Number(row?.completed ?? 0) === 1;
    const attempts = Number(row?.attempts ?? 0);
    const touched = Boolean(row) && (Object.keys(steps).length > 0 || attempts > 0);
    out[l.id] = {
      lessonId: l.id,
      steps,
      mastery: Number(row?.mastery ?? 0),
      bestQuiz: Number(row?.best_quiz ?? 0),
      attempts,
      timeSpent: Number(row?.time_spent ?? 0),
      completed,
      completedAt: row?.completed_at != null ? Number(row.completed_at) : null,
      unlocked,
      lockReasons: missing,
      status: completed ? "completed" : !unlocked ? "locked" : touched ? "in_progress" : "available",
      lastCode: typeof steps === "object" ? undefined : undefined,
    };
  }
  return out;
}

function emptyResult(partial: Partial<EventResult>): EventResult {
  return { ok: true, xpAwarded: 0, xpReasons: [], newAchievements: [], ...partial };
}

export function recordLessonEvent(userId: string, lessonId: string, event: LessonEvent): EventResult {
  const lesson = LESSON_MAP[lessonId];
  if (!lesson) return { ...emptyResult({}), ok: false, message: "Unknown lesson." };
  const db = getDb();
  const prereqMissing = lesson.prerequisites.filter((p) => {
    const r = db.prepare("SELECT completed FROM lesson_progress WHERE user_id = ? AND lesson_id = ?").get(userId, p) as Row | undefined;
    return Number(r?.completed ?? 0) !== 1;
  });
  if (prereqMissing.length > 0) {
    return {
      ok: false,
      xpAwarded: 0,
      xpReasons: [],
      newAchievements: [],
      message: `This lesson is locked. Complete first: ${prereqMissing.map((p) => LESSON_MAP[p]?.title ?? p).join(", ")}.`,
    };
  }
  const now = nowMs();
  const row = (db.prepare("SELECT * FROM lesson_progress WHERE user_id = ? AND lesson_id = ?").get(userId, lessonId) as Row | undefined) ?? {};
  const steps = parseJson<LessonStepState>(String(row.steps_json ?? "{}"), {});
  steps.examples = steps.examples ?? {};
  const xpReasons: string[] = [];
  let xpAwarded = 0;
  let message: string | undefined;
  let passed: boolean | undefined;
  let duration = 0;

  const award = (amount: number, reason: string, source: string) => {
    const got = applyXp(userId, amount, reason, source);
    if (got > 0) {
      xpAwarded += got;
      xpReasons.push(reason);
    }
  };

  if (event.type === "explain_viewed") {
    steps.explain = true;
    award(XP.EXPLAIN, `Read: ${lesson.title}`, `lesson:${lessonId}:explain`);
  } else if (event.type === "example_viewed") {
    const idx = Math.max(0, Math.min(lesson.examples.length - 1, Math.floor(event.index)));
    if (!steps.examples[String(idx)]) {
      steps.examples[String(idx)] = true;
      award(XP.EXAMPLE, `Example: ${lesson.examples[idx]?.title ?? lesson.title}`, `lesson:${lessonId}:ex:${idx}`);
    }
  } else if (event.type === "explain_again") {
    steps.remediationViewed = true;
  } else if (event.type === "solution_viewed") {
    const kind = event.kind;
    const cur = steps[kind] ?? { solved: false, hintsUsed: 0, solutionViewed: false, attempts: 0 };
    steps[kind] = { ...cur, solutionViewed: true };
    message = "The worked solution is open. Read each line, then close it and write the solution yourself to keep the XP you have earned.";
  } else if (event.type === "guided_result" || event.type === "independent_result") {
    const kind = event.type === "guided_result" ? "guided" : "independent";
    const hints = Math.max(0, Math.floor(Number(event.hintsUsed) || 0));
    const sol = Boolean(event.solutionViewed);
    duration = Math.max(0, Math.min(900, Math.round(Number(event.durationSec) || 0)));
    const prev = steps[kind];
    const attempts = (prev?.attempts ?? 0) + 1;
    if (event.passed) {
      if (!prev?.solved) {
        steps[kind] = { solved: true, hintsUsed: hints, solutionViewed: sol, attempts };
        const amount = kind === "guided" ? guidedXp(hints, sol) : independentXp(hints, sol);
        const source = kind === "guided" ? `ex:${lessonId}:guided:first` : `ex:${lessonId}:independent:first`;
        award(amount, kind === "guided" ? `Guided practice: ${lesson.title}` : `Independent practice: ${lesson.title}`, source);
        message = sol
          ? "Solved. You used the solution, so this counts for less XP — try a similar challenge without it next time."
          : hints > 0
            ? `Solved with ${hints} hint${hints > 1 ? "s" : ""}. Next time, try the first step on your own for bonus XP.`
            : "Solved independently — full XP. Excellent work.";
      } else {
        // Revisiting a solved exercise earns a small reinforcement bonus (max 2 times).
        const prior = db.prepare("SELECT COUNT(*) AS c FROM xp_events WHERE user_id = ? AND source LIKE ?").get(userId, `ex:${lessonId}:${kind}:revisit:%`) as Row;
        const count = Number(prior.c ?? 0);
        steps[kind] = { ...prev, attempts };
        if (!sol && count < 2) {
          award(XP.REVISIT, `Revisit: ${lesson.title}`, `ex:${lessonId}:${kind}:revisit:${count + 1}`);
          message = "Review solved again — reinforcement XP awarded.";
        } else {
          message = "Correct again. Repetition builds durable memory.";
        }
      }
    } else {
      steps[kind] = {
        solved: prev?.solved ?? false,
        hintsUsed: prev?.hintsUsed ?? hints,
        solutionViewed: prev?.solutionViewed ?? sol,
        attempts,
      };
      message = "Not all checks passed yet. Read the feedback carefully, change one thing at a time, and try again.";
    }
    passed = Boolean(event.passed);
    db.prepare(
      "INSERT INTO exercise_attempts (user_id, exercise_id, lesson_id, kind, passed, code, hints_used, solution_viewed, duration, passed_tests, total_tests, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    ).run(
      userId,
      `${lessonId}:${kind}`,
      lessonId,
      kind,
      event.passed ? 1 : 0,
      String(event.code ?? "").slice(0, 20000),
      hints,
      sol ? 1 : 0,
      duration,
      Math.max(0, Math.floor(Number(event.passedTests) || 0)),
      Math.max(0, Math.floor(Number(event.totalTests) || 0)),
      now
    );
  } else if (event.type === "quiz_result") {
    const total = Math.max(1, Math.floor(Number(event.total) || 1));
    const score = Math.max(0, Math.min(total, Math.floor(Number(event.score) || 0)));
    const pct = Math.round((score / total) * 100);
    steps.quizAttempts = (steps.quizAttempts ?? 0) + 1;
    const prevBest = steps.quizBest ?? 0;
    steps.quizBest = Math.max(prevBest, pct);
    db.prepare("INSERT INTO quiz_attempts (user_id, lesson_id, score, total, answers_json, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(
      userId,
      lessonId,
      score,
      total,
      JSON.stringify(event.answers ?? []).slice(0, 20000),
      now
    );
    passed = pct >= MASTERY.QUIZ_PASS;
    if (passed) {
      award(Math.round((20 * pct) / 100), `Knowledge check: ${lesson.title}`, `quiz:${lessonId}:pass`);
      message = pct === 100 ? "Perfect score — concept mastered." : `Passed with ${pct}%. Review the explanations for any missed questions.`;
    } else {
      message = `Scored ${pct}%. You need ${MASTERY.QUIZ_PASS}% to pass. Read the feedback and revisit the explanation — this is normal and part of learning.`;
    }
  }

  if (duration > 0) addActivity(userId, duration);

  const mastery = computeMastery({ steps, exampleCount: lesson.examples.length, quizCount: lesson.quiz.length });
  const completedNow = Boolean(steps.guided?.solved && steps.independent?.solved && (steps.quizBest ?? 0) >= MASTERY.QUIZ_PASS);
  const wasCompleted = Number(row.completed ?? 0) === 1;
  let lessonCompleted = false;
  if (completedNow && !wasCompleted) {
    lessonCompleted = true;
    award(lesson.xp, `Lesson complete: ${lesson.title}`, `lesson:${lessonId}:complete`);
    db.prepare(
      "INSERT OR IGNORE INTO review_schedule (user_id, lesson_id, ease, interval_days, due_at, reps, lapses) VALUES (?, ?, 2.3, 1, ?, 0, 0)"
    ).run(userId, lessonId, now + 86400000);
    message = `Lesson complete! +${lesson.xp} XP bonus. A review is scheduled for tomorrow to lock it in.`;
  } else if (completedNow && !lessonCompleted) {
    const base = steps.guided?.solved && steps.independent?.solved && (steps.quizBest ?? 0) >= MASTERY.QUIZ_PASS;
    if (base && event.type === "quiz_result" && passed && (steps.quizBest ?? 0) === 100) {
      message = "Perfect score — concept mastered.";
    }
  }

  const completedFlag = completedNow || wasCompleted;
  db.prepare(
    `INSERT INTO lesson_progress (user_id, lesson_id, steps_json, mastery, best_quiz, attempts, time_spent, completed, completed_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id, lesson_id) DO UPDATE SET
       steps_json = excluded.steps_json, mastery = excluded.mastery, best_quiz = excluded.best_quiz,
       attempts = excluded.attempts, time_spent = excluded.time_spent, completed = excluded.completed,
       completed_at = COALESCE(lesson_progress.completed_at, excluded.completed_at), updated_at = excluded.updated_at`
  ).run(
    userId,
    lessonId,
    JSON.stringify(steps),
    mastery,
    steps.quizBest ?? 0,
    (steps.guided?.attempts ?? 0) + (steps.independent?.attempts ?? 0),
    Number(row.time_spent ?? 0) + duration,
    completedFlag ? 1 : 0,
    completedNow ? now : null,
    now
  );

  const newAchievements = evaluateAchievements(userId);
  return { ok: true, xpAwarded, xpReasons, newAchievements, message, lessonCompleted, mastery, passed };
}

export function submitReview(userId: string, lessonId: string, score: number, total: number): EventResult {
  const lesson = LESSON_MAP[lessonId];
  const db = getDb();
  if (!lesson) return { ...emptyResult({}), ok: false, message: "Unknown lesson." };
  const sched = db.prepare("SELECT * FROM review_schedule WHERE user_id = ? AND lesson_id = ?").get(userId, lessonId) as Row | undefined;
  if (!sched) return { ...emptyResult({}), ok: false, message: "This lesson is not in your review schedule yet." };
  const t = Math.max(1, Math.floor(Number(total) || 1));
  const s = Math.max(0, Math.min(t, Math.floor(Number(score) || 0)));
  const pct = Math.round((s / t) * 100);
  const passed = pct >= MASTERY.QUIZ_PASS;
  const now = nowMs();
  let ease = Number(sched.ease ?? 2.3);
  let interval = Number(sched.interval_days ?? 1);
  let reps = Number(sched.reps ?? 0);
  let lapses = Number(sched.lapses ?? 0);
  if (passed) {
    ease = Math.min(2.8, ease + (pct >= 90 ? 0.15 : 0.05));
    reps += 1;
    interval = Math.max(1, Math.round(interval * ease));
  } else {
    lapses += 1;
    ease = Math.max(1.3, ease - 0.2);
    interval = 1;
  }
  db.prepare("UPDATE review_schedule SET ease = ?, interval_days = ?, due_at = ?, reps = ?, lapses = ? WHERE user_id = ? AND lesson_id = ?").run(
    Math.round(ease * 100) / 100,
    interval,
    now + interval * 86400000,
    reps,
    lapses,
    userId,
    lessonId
  );
  let xpAwarded = 0;
  const xpReasons: string[] = [];
  if (passed) {
    const got = applyXp(userId, XP.REVIEW, `Review: ${lesson.title}`, `review:${lessonId}:rep${reps}`);
    if (got > 0) {
      xpAwarded = got;
      xpReasons.push(`Review: ${lesson.title}`);
    }
  }
  const newAchievements = evaluateAchievements(userId);
  return {
    ok: true,
    xpAwarded,
    xpReasons,
    newAchievements,
    passed,
    message: passed
      ? `Review passed (${pct}%). Next review in ${interval} day${interval === 1 ? "" : "s"}.`
      : `Review scored ${pct}%. No problem — it is due again tomorrow. Re-read the explanation and examples tonight.`,
  };
}

export function getState(userId: string): StateView {
  const db = getDb();
  const userRow = db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as Row;
  const prefs = getPreferences(userId);
  const xp = getXpTotal(userId);
  const career = computeCareer(userId);
  const qualified =
    career.evidenceCount.capstonesCompleted >= 3 && career.readiness >= 80 && career.interviewsCompleted >= 2;
  const rank = rankForXp(xp, qualified);
  const streak = streakInfo(userId);
  const lessons = buildLessonViews(userId);
  const done = completedSet(userId);
  const now = nowMs();

  const activityRows = db
    .prepare("SELECT day, seconds, xp FROM activity_days WHERE user_id = ? ORDER BY day")
    .all(userId) as Row[];
  const activity = activityRows.map((r) => ({ day: String(r.day), seconds: Number(r.seconds), xp: Number(r.xp) }));
  const today = dayKey();
  const minutesToday = Math.floor((activity.find((a) => a.day === today)?.seconds ?? 0) / 60);
  const totalMinutes = Math.floor(activity.reduce((sum, a) => sum + a.seconds, 0) / 60);

  const lessonList = Object.values(lessons);
  const lessonsCompleted = lessonList.filter((l) => l.completed).length;
  const overallProgress = Math.round(lessonList.reduce((sum, l) => sum + (l.completed ? 100 : l.mastery), 0) / Math.max(1, lessonList.length));

  const bossRows = db.prepare("SELECT boss_id, MAX(passed) AS passed FROM boss_attempts WHERE user_id = ? GROUP BY boss_id").all(userId) as Row[];
  const bossPassedSet = new Set(bossRows.filter((r) => Number(r.passed) === 1).map((r) => String(r.boss_id)));

  const levels = LEVELS.map((meta) => {
    const ls = lessonsOfLevel(meta.id).map((l) => lessons[l.id]);
    const completedCount = ls.filter((l) => l.completed).length;
    const masteryAvg = ls.length ? Math.round(ls.reduce((s, l) => s + l.mastery, 0) / ls.length) : 0;
    const boss = BOSSES.find((b) => b.level === meta.id);
    return {
      ...meta,
      lessonCount: ls.length,
      completedCount,
      masteryAvg,
      unlocked: meta.id === 11 ? lessonsOfLevel(10).every((l) => done.has(l.id)) : ls.length > 0 && ls[0].unlocked,
      bossPassed: boss ? bossPassedSet.has(boss.id) : false,
    };
  });

  const next = ALL_LESSONS.find((l) => !done.has(l.id) && lessons[l.id].unlocked) ?? null;
  const nextLesson = next
    ? {
        id: next.id,
        title: next.title,
        level: next.level,
        levelTitle: LEVELS.find((lv) => lv.id === next.level)?.title ?? "",
        reason: lessons[next.id].status === "in_progress" ? "You have already started this lesson — continue where you left off." : "All prerequisites are complete. This is your next step.",
      }
    : null;

  const schedRows = db
    .prepare(
      "SELECT r.*, p.lesson_id AS lid FROM review_schedule r JOIN lesson_progress p ON p.user_id = r.user_id AND p.lesson_id = r.lesson_id WHERE r.user_id = ? ORDER BY r.due_at"
    )
    .all(userId) as Row[];
  const reviewSchedule: ReviewView[] = schedRows
    .filter((r) => LESSON_MAP[String(r.lesson_id)])
    .map((r) => ({
      lessonId: String(r.lesson_id),
      title: LESSON_MAP[String(r.lesson_id)].title,
      dueAt: Number(r.due_at),
      intervalDays: Number(r.interval_days),
      reps: Number(r.reps),
    }));
  const dueReviews = reviewSchedule.filter((r) => r.dueAt <= now);

  const projectRows = db.prepare("SELECT * FROM project_progress WHERE user_id = ?").all(userId) as Row[];
  const projectMap = new Map(projectRows.map((r) => [String(r.project_id), r]));
  const projects: Record<string, ProjectProgressView> = {};
  for (const p of PROJECTS) {
    const row = projectMap.get(p.id);
    const milestones = parseJson<string[]>(String(row?.milestones_json ?? "[]"), []);
    const requirements = parseJson<number[]>(String(row?.requirements_json ?? "[]"), []);
    const evaluation = parseJson<string[]>(String(row?.evaluation_json ?? "[]"), []);
    const status = (row?.status as ProjectProgressView["status"]) ?? "not_started";
    projects[p.id] = {
      projectId: p.id,
      milestones,
      requirements,
      evaluation,
      repoUrl: String(row?.repo_url ?? ""),
      notes: String(row?.notes ?? ""),
      status,
      startedAt: row?.started_at != null ? Number(row.started_at) : null,
      completedAt: row?.completed_at != null ? Number(row.completed_at) : null,
      unlocked: p.requires.every((req) => done.has(req)),
      score: status === "completed" ? Math.round((evaluation.length / Math.max(1, p.evaluation.length)) * 100) : 0,
    };
  }
  const completedProjects = Object.values(projects).filter((p) => p.status === "completed");

  const quests = listQuests(userId, prefs);

  const unlockedRows = db.prepare("SELECT achievement_id, unlocked_at FROM achievements WHERE user_id = ?").all(userId) as Row[];
  const unlockedMap = new Map(unlockedRows.map((r) => [String(r.achievement_id), Number(r.unlocked_at)]));
  const achievements = ACHIEVEMENTS.map((a) => ({
    ...a,
    unlocked: unlockedMap.has(a.id),
    unlockedAt: unlockedMap.get(a.id) ?? null,
  }));
  const recentAchievements = achievements
    .filter((a): a is typeof a & { unlockedAt: number } => a.unlockedAt !== null)
    .sort((a, b) => b.unlockedAt - a.unlockedAt)
    .slice(0, 5);

  const xpLogRows = db
    .prepare("SELECT amount, reason, created_at FROM xp_events WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 15")
    .all(userId) as Row[];
  const xpLog = xpLogRows.map((r) => ({ amount: Number(r.amount), reason: String(r.reason), createdAt: Number(r.created_at) }));

  const masteryByConcept = ALL_LESSONS.filter((l) => lessons[l.id].mastery > 0 || lessons[l.id].attempts > 0).map((l) => ({
    concept: l.concepts[0] ?? l.title,
    mastery: lessons[l.id].mastery,
    lessonId: l.id,
    lessonTitle: l.title,
  }));

  const solvedSide = new Set(
    (db.prepare("SELECT DISTINCT exercise_id FROM exercise_attempts WHERE user_id = ? AND lesson_id = 'side' AND passed = 1").all(userId) as Row[]).map((r) =>
      String(r.exercise_id)
    )
  );
  const sideQuests = SIDE_QUESTS.map((s) => ({ id: s.id, solved: solvedSide.has(s.id) }));

  const interviewRows = db
    .prepare("SELECT id, role, score, completed_at FROM interviews WHERE user_id = ? AND status = 'completed' ORDER BY completed_at DESC")
    .all(userId) as Row[];
  const interviews = interviewRows.map((r) => ({
    id: String(r.id),
    role: String(r.role),
    score: Number(r.score),
    completedAt: r.completed_at != null ? Number(r.completed_at) : null,
  }));
  const reportRow = db.prepare("SELECT created_at FROM career_reports WHERE user_id = ? ORDER BY created_at DESC LIMIT 1").get(userId) as Row | undefined;

  return {
    user: { id: String(userRow.id), name: String(userRow.name), email: String(userRow.email), createdAt: Number(userRow.created_at) },
    prefs,
    xp,
    rank,
    streak: streak.streak,
    longestStreak: streak.longest,
    activeToday: streak.activeToday,
    minutesToday,
    totalMinutes,
    lessonsCompleted,
    totalLessons: ALL_LESSONS.length,
    totalCoreLessons: coreLessons().length,
    projectsCompleted: completedProjects.length,
    totalProjects: PROJECTS.length,
    capstonesCompleted: completedProjects.filter((p) => PROJECTS.find((x) => x.id === p.projectId)?.kind === "capstone").length,
    bossesPassed: bossPassedSet.size,
    totalBosses: BOSSES.length,
    quizzesPassed: lessonList.filter((l) => l.bestQuiz >= MASTERY.QUIZ_PASS).length,
    overallProgress,
    levels,
    lessons,
    nextLesson,
    dueReviews,
    reviewSchedule,
    projects,
    quests,
    achievements,
    recentAchievements,
    activity,
    xpByDay: activity.slice(-14).map((a) => ({ day: a.day, xp: a.xp })),
    xpLog,
    masteryByConcept,
    career,
    sideQuests,
    interviews,
    hasReport: Boolean(reportRow),
    lastReportAt: reportRow ? Number(reportRow.created_at) : null,
  };
}

export function achievementTitle(id: string): string {
  return ACHIEVEMENT_MAP[id]?.title ?? id;
}

export function allBossesPassed(userId: string): Set<string> {
  const rows = getDb().prepare("SELECT boss_id FROM boss_attempts WHERE user_id = ? AND passed = 1").all(userId) as Row[];
  return new Set(rows.map((r) => String(r.boss_id)));
}

export function isBoss(id: string): boolean {
  return Boolean(BOSS_MAP[id]);
}
