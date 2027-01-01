import { dbAll, dbGet, dbInsert, dbInsertIgnore, dbUpdate, dbUpsert, dayKey, eq, nowMs, parseJson } from "./db";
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
import { applyXp, addActivity } from "./xp";
import { DEFAULT_THEME, isThemeId } from "./themes";
import { clampSpeechRate } from "./speech";
import { GEMINI_VOICE_PREFIX, parseGeminiVoice } from "./providers";
import { activityDaysFromRows, evaluateAchievements, streakInfoFromDays } from "./achievements";
import { listQuests } from "./quests";
import { gradePython, publicTestResults } from "./grade-python";
import { gradeQuiz } from "./grade-quiz";
import { dueMistakes, recordMistakes } from "./mistakes";
import { applyStreakFreeze } from "./streak-freeze";
import { catalogPayload } from "./public-content";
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
      passed?: boolean;
      hintsUsed: number;
      solutionViewed: boolean;
      code?: string;
      durationSec?: number;
      passedTests?: number;
      totalTests?: number;
    }
  | { type: "quiz_result"; score?: number; total?: number; answers?: unknown };

/** A browser voice URI, a valid "gemini:<voice>" value, or "" for Auto. */
function normalizeReadAloudVoice(value: string): string {
  if (value.startsWith(GEMINI_VOICE_PREFIX) && !parseGeminiVoice(value)) return "";
  return value;
}

export async function getPreferences(userId: string): Promise<PreferencesView> {
  const row = await dbGet<Row>("preferences", [eq("user_id", userId)]);
  if (!row) {
    await dbInsertIgnore("preferences", { user_id: userId }, ["user_id"]);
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
    streakFreezes: Math.max(0, Math.floor(Number(row.streak_freezes ?? 1))),
  };
}

export async function updatePreferences(userId: string, patch: Record<string, unknown>): Promise<PreferencesView> {
  const cur = await getPreferences(userId);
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
  await dbUpdate(
    "preferences",
    [eq("user_id", userId)],
    {
      daily_goal_minutes: next.dailyGoalMinutes,
      pace: next.pace,
      reminders: next.reminders ? 1 : 0,
      explanation_style: next.explanationStyle,
      difficulty: next.difficulty,
      session_minutes: next.sessionMinutes,
      theme: next.theme,
      read_aloud_voice: next.readAloudVoice,
      read_aloud_rate: next.readAloudRate,
    }
  );
  return next;
}

const ORIGINAL_PREREQS: Record<string, string[]> = {
  "l10-1": ["l9-2"],
  "l10-2": ["l10-1"],
  "l12-1": ["l10-2"],
};

function prereqsMet(lessonId: string, prereqs: string[], done: Set<string>): boolean {
  if (prereqs.every((p) => done.has(p))) return true;
  const legacy = ORIGINAL_PREREQS[lessonId];
  return Boolean(legacy && legacy.every((p) => done.has(p)));
}

function unlockFor(lessonId: string, prereqs: string[], done: Set<string>): string[] {
  if (prereqsMet(lessonId, prereqs, done)) return [];
  return prereqs.filter((p) => !done.has(p)).map((p) => LESSON_MAP[p]?.title ?? p);
}

async function loadLessonState(
  userId: string
): Promise<{ lessons: Record<string, LessonProgressView>; done: Set<string>; rowsByLesson: Map<string, Row> }> {
  const rows = await dbAll<Row>("lesson_progress", [eq("user_id", userId)]);
  const rowsByLesson = new Map(rows.map((r) => [String(r.lesson_id), r]));
  const done = new Set(rows.filter((r) => Number(r.completed ?? 0) === 1).map((r) => String(r.lesson_id)));
  const user = await dbGet<Row>("users", [eq("id", userId)]);
  const placement = Number(user?.placement_level ?? 0);
  const out: Record<string, LessonProgressView> = {};
  for (const l of ALL_LESSONS) {
    const row = rowsByLesson.get(l.id);
    const steps = parseJson<LessonStepState>(String(row?.steps_json ?? "{}"), {});
    const missing = unlockFor(l.id, l.prerequisites, done);
    const unlocked = missing.length === 0 || (placement > 1 && l.level < placement);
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
  return { lessons: out, done, rowsByLesson };
}

function emptyResult(partial: Partial<EventResult>): EventResult {
  return { ok: true, xpAwarded: 0, xpReasons: [], newAchievements: [], ...partial };
}

export async function recordLessonEvent(userId: string, lessonId: string, event: LessonEvent): Promise<EventResult> {
  const lesson = LESSON_MAP[lessonId];
  if (!lesson) return { ...emptyResult({}), ok: false, message: "Unknown lesson." };
  const rows = await dbAll<Row>("lesson_progress", [eq("user_id", userId)]);
  const byLesson = new Map(rows.map((r) => [String(r.lesson_id), r]));
  const doneIds = new Set([...byLesson.entries()].filter(([, row]) => Number(row.completed ?? 0) === 1).map(([id]) => id));
  const prereqMissing = prereqsMet(lessonId, lesson.prerequisites, doneIds)
    ? []
    : lesson.prerequisites.filter((p) => Number(byLesson.get(p)?.completed ?? 0) !== 1);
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
  const row = byLesson.get(lessonId) ?? {};
  const steps = parseJson<LessonStepState>(String(row.steps_json ?? "{}"), {});
  steps.examples = steps.examples ?? {};
  const xpReasons: string[] = [];
  let xpAwarded = 0;
  let message: string | undefined;
  let passed: boolean | undefined;
  let duration = 0;
  let gradeDetail: Record<string, unknown> | undefined;

  const award = async (amount: number, reason: string, source: string) => {
    const got = await applyXp(userId, amount, reason, source);
    if (got > 0) {
      xpAwarded += got;
      xpReasons.push(reason);
    }
  };

  if (event.type === "explain_viewed") {
    steps.explain = true;
    await award(XP.EXPLAIN, `Read: ${lesson.title}`, `lesson:${lessonId}:explain`);
  } else if (event.type === "example_viewed") {
    const idx = Math.max(0, Math.min(lesson.examples.length - 1, Math.floor(event.index)));
    if (!steps.examples[String(idx)]) {
      steps.examples[String(idx)] = true;
      await award(XP.EXAMPLE, `Example: ${lesson.examples[idx]?.title ?? lesson.title}`, `lesson:${lessonId}:ex:${idx}`);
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
    const exercise = kind === "guided" ? lesson.guided : lesson.independent;
    const graded = await gradePython(String(event.code ?? ""), exercise.tests);
    const serverPassed = Boolean(graded.ok) && graded.results.length > 0 && graded.results.every((t) => t.passed);
    gradeDetail = {
      results: publicTestResults(graded.results),
      error: graded.error,
      fatal: graded.fatal ?? null,
      stdout: graded.stdout,
    };
    const prev = steps[kind];
    const attempts = (prev?.attempts ?? 0) + 1;
    if (serverPassed) {
      if (!prev?.solved) {
        steps[kind] = { solved: true, hintsUsed: hints, solutionViewed: sol, attempts };
        const amount = kind === "guided" ? guidedXp(hints, sol) : independentXp(hints, sol);
        const source = kind === "guided" ? `ex:${lessonId}:guided:first` : `ex:${lessonId}:independent:first`;
        await award(amount, kind === "guided" ? `Guided practice: ${lesson.title}` : `Independent practice: ${lesson.title}`, source);
        message = sol
          ? "Solved. You used the solution, so this counts for less XP — try a similar challenge without it next time."
          : hints > 0
            ? `Solved with ${hints} hint${hints > 1 ? "s" : ""}. Next time, try the first step on your own for bonus XP.`
            : "Solved independently — full XP. Excellent work.";
      } else {
        // Revisiting a solved exercise earns a small reinforcement bonus (max 2 times).
        const xpRows = await dbAll<Row>("xp_events", [eq("user_id", userId)], { columns: ["source"] });
        const prefix = `ex:${lessonId}:${kind}:revisit:`;
        const count = xpRows.filter((r) => String(r.source ?? "").startsWith(prefix)).length;
        steps[kind] = { ...prev, attempts };
        if (!sol && count < 2) {
          await award(XP.REVISIT, `Revisit: ${lesson.title}`, `ex:${lessonId}:${kind}:revisit:${count + 1}`);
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
    passed = serverPassed;
    if (!serverPassed) {
      await recordMistakes(userId, lessonId, "exercise", `${lessonId}:${kind}`, exercise.prompt);
    }
    await dbInsert("exercise_attempts", {
      user_id: userId,
      exercise_id: `${lessonId}:${kind}`,
      lesson_id: lessonId,
      kind,
      passed: serverPassed ? 1 : 0,
      code: String(event.code ?? "").slice(0, 20000),
      hints_used: hints,
      solution_viewed: sol ? 1 : 0,
      duration,
      passed_tests: graded.results.filter((t) => t.passed).length,
      total_tests: graded.results.length || exercise.tests.length,
      created_at: now,
    });
  } else if (event.type === "quiz_result") {
    const answerMap = normalizeQuizAnswers(lesson.quiz.map((q) => q.id), event.answers);
    const gradedQuiz = gradeQuiz(lesson.quiz, answerMap);
    const total = Math.max(1, gradedQuiz.total);
    const score = gradedQuiz.score;
    gradeDetail = { items: gradedQuiz.items, score, total };
    for (const item of gradedQuiz.items) {
      if (!item.correct) {
        const question = lesson.quiz.find((q) => q.id === item.id);
        await recordMistakes(userId, lessonId, "quiz", item.id, question?.prompt ?? item.id);
      }
    }
    const pct = Math.round((score / total) * 100);
    steps.quizAttempts = (steps.quizAttempts ?? 0) + 1;
    const prevBest = steps.quizBest ?? 0;
    steps.quizBest = Math.max(prevBest, pct);
    await dbInsert("quiz_attempts", {
      user_id: userId,
      lesson_id: lessonId,
      score,
      total,
      answers_json: JSON.stringify(event.answers ?? []).slice(0, 20000),
      created_at: now,
    });
    passed = pct >= MASTERY.QUIZ_PASS;
    if (passed) {
      await award(Math.round((20 * pct) / 100), `Knowledge check: ${lesson.title}`, `quiz:${lessonId}:pass`);
      message = pct === 100 ? "Perfect score — concept mastered." : `Passed with ${pct}%. Review the explanations for any missed questions.`;
    } else {
      message = `Scored ${pct}%. You need ${MASTERY.QUIZ_PASS}% to pass. Read the feedback and revisit the explanation — this is normal and part of learning.`;
    }
  }

  if (duration > 0) await addActivity(userId, duration);

  const mastery = computeMastery({ steps, exampleCount: lesson.examples.length, quizCount: lesson.quiz.length });
  const completedNow = Boolean(steps.guided?.solved && steps.independent?.solved && (steps.quizBest ?? 0) >= MASTERY.QUIZ_PASS);
  const wasCompleted = Number(row.completed ?? 0) === 1;
  let lessonCompleted = false;
  if (completedNow && !wasCompleted) {
    lessonCompleted = true;
    await award(lesson.xp, `Lesson complete: ${lesson.title}`, `lesson:${lessonId}:complete`);
    await dbInsertIgnore(
      "review_schedule",
      { user_id: userId, lesson_id: lessonId, ease: 2.3, interval_days: 1, due_at: now + 86400000, reps: 0, lapses: 0 },
      ["user_id", "lesson_id"]
    );
    message = `Lesson complete! +${lesson.xp} XP bonus. A review is scheduled for tomorrow to lock it in.`;
  } else if (completedNow && !lessonCompleted) {
    const base = steps.guided?.solved && steps.independent?.solved && (steps.quizBest ?? 0) >= MASTERY.QUIZ_PASS;
    if (base && event.type === "quiz_result" && passed && (steps.quizBest ?? 0) === 100) {
      message = "Perfect score — concept mastered.";
    }
  }

  const completedFlag = completedNow || wasCompleted;
  const completedAt = row.completed_at != null ? Number(row.completed_at) : completedNow ? now : null;
  await dbUpsert(
    "lesson_progress",
    {
      user_id: userId,
      lesson_id: lessonId,
      steps_json: JSON.stringify(steps),
      mastery,
      best_quiz: steps.quizBest ?? 0,
      attempts: (steps.guided?.attempts ?? 0) + (steps.independent?.attempts ?? 0),
      time_spent: Number(row.time_spent ?? 0) + duration,
      completed: completedFlag ? 1 : 0,
      completed_at: completedAt,
      updated_at: now,
    },
    ["user_id", "lesson_id"]
  );

  const newAchievements = await evaluateAchievements(userId);
  return { ok: true, xpAwarded, xpReasons, newAchievements, message, lessonCompleted, mastery, passed, grade: gradeDetail };
}

function normalizeQuizAnswers(ids: string[], answers: unknown): Record<string, string> {
  if (Array.isArray(answers)) {
    return Object.fromEntries(ids.map((id, i) => [id, String(answers[i] ?? "")]));
  }
  if (answers && typeof answers === "object") {
    const out: Record<string, string> = {};
    for (const id of ids) out[id] = String((answers as Record<string, unknown>)[id] ?? "");
    return out;
  }
  return Object.fromEntries(ids.map((id) => [id, ""]));
}

export async function submitReview(
  userId: string,
  lessonId: string,
  payload: { score?: number; total?: number; code?: string; blanks?: Record<string, string> }
): Promise<EventResult> {
  const lesson = LESSON_MAP[lessonId];
  if (!lesson) return { ...emptyResult({}), ok: false, message: "Unknown lesson." };
  const sched = await dbGet<Row>("review_schedule", [eq("user_id", userId), eq("lesson_id", lessonId)]);
  if (!sched) return { ...emptyResult({}), ok: false, message: "This lesson is not in your review schedule yet." };
  const { recallForLesson } = await import("./curriculum/recall");
  const { gradeQuiz } = await import("./grade-quiz");
  const recall = recallForLesson(lessonId);
  let s = 0;
  let t = 1;
  const detail: Record<string, unknown> = {};
  if (recall) {
    const graded = await gradePython(String(payload.code ?? ""), recall.coding.tests);
    const codingPassed = Boolean(graded.ok) && graded.results.every((r) => r.passed);
    detail.coding = { passed: codingPassed, results: publicTestResults(graded.results), fatal: graded.fatal ?? null };
    const blankResults = recall.blanks.map((b) => {
      const given = String(payload.blanks?.[b.id] ?? "").trim();
      const correct = b.accepted.some((a) => a.toLowerCase() === given.toLowerCase());
      return { id: b.id, correct };
    });
    detail.blanks = blankResults;
    t = 1 + blankResults.length;
    s = (codingPassed ? 1 : 0) + blankResults.filter((b) => b.correct).length;
    if (!codingPassed) await recordMistakes(userId, lessonId, "recall", `${lessonId}:recall`, recall.coding.prompt);
  } else {
    const gradedQuiz = gradeQuiz(lesson.quiz, {});
    t = gradedQuiz.total;
    s = 0;
  }
  const pct = Math.round((s / t) * 100);
  await dbInsert("review_attempts", {
    user_id: userId,
    lesson_id: lessonId,
    score: s,
    total: t,
    detail_json: JSON.stringify(detail).slice(0, 20000),
    created_at: nowMs(),
  });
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
  await dbUpdate(
    "review_schedule",
    [eq("user_id", userId), eq("lesson_id", lessonId)],
    {
      ease: Math.round(ease * 100) / 100,
      interval_days: interval,
      due_at: now + interval * 86400000,
      reps,
      lapses,
    }
  );
  let xpAwarded = 0;
  const xpReasons: string[] = [];
  if (passed) {
    const got = await applyXp(userId, XP.REVIEW, `Review: ${lesson.title}`, `review:${lessonId}:rep${reps}`);
    if (got > 0) {
      xpAwarded = got;
      xpReasons.push(`Review: ${lesson.title}`);
    }
  }
  const newAchievements = await evaluateAchievements(userId);
  return {
    ok: true,
    xpAwarded,
    xpReasons,
    newAchievements,
    passed,
    message: passed
      ? `Review passed (${pct}%). Next review in ${interval} day${interval === 1 ? "" : "s"}.`
      : `Review scored ${pct}%. No problem — it is due again tomorrow. Re-read the explanation and examples tonight.`,
    grade: detail,
  };
}

export async function getState(userId: string): Promise<StateView> {
  // Read each table once, then share the rows between state, career, streak and quests.
  const userPromise = dbGet<Row>("users", [eq("id", userId)]);
  const prefsPromise = getPreferences(userId);
  const lessonPromise = loadLessonState(userId);
  const activityPromise = dbAll<Row>("activity_days", [eq("user_id", userId)], { order: [{ col: "day", asc: true }] });
  const xpEventsPromise = dbAll<Row>("xp_events", [eq("user_id", userId)], {
    columns: ["amount", "reason", "source", "day", "created_at"],
    order: [{ col: "created_at", asc: false }, { col: "id", asc: false }],
  });
  const attemptPromise = dbAll<Row>("exercise_attempts", [eq("user_id", userId), eq("passed", 1)], {
    columns: ["lesson_id", "exercise_id", "kind", "hints_used", "solution_viewed", "created_at"],
  });
  const quizPromise = dbAll<Row>("quiz_attempts", [eq("user_id", userId)], {
    columns: ["lesson_id", "score", "total", "created_at"],
  });
  const bossPromise = dbAll<Row>("boss_attempts", [eq("user_id", userId), eq("passed", 1)], { columns: ["boss_id"] });
  const schedPromise = dbAll<Row>("review_schedule", [eq("user_id", userId)], { order: [{ col: "due_at", asc: true }] });
  const projectPromise = dbAll<Row>("project_progress", [eq("user_id", userId)]);
  const unlockedPromise = dbAll<Row>("achievements", [eq("user_id", userId)], { columns: ["achievement_id", "unlocked_at"] });
  const interviewPromise = dbAll<Row>("interviews", [eq("user_id", userId), eq("status", "completed")], {
    columns: ["id", "role", "score", "completed_at"],
    order: [{ col: "completed_at", asc: false }],
  });
  const reportPromise = dbAll<Row>("career_reports", [eq("user_id", userId)], {
    columns: ["created_at"],
    order: [{ col: "created_at", asc: false }],
    limit: 1,
  });

  const [
    userRow,
    prefs,
    lessonState,
    activityRows,
    xpEventRows,
    attemptRows,
    quizRows,
    bossRows,
    schedRows,
    projectRows,
    unlockedRows,
    interviewRows,
    reportRows,
  ] = await Promise.all([
    userPromise,
    prefsPromise,
    lessonPromise,
    activityPromise,
    xpEventsPromise,
    attemptPromise,
    quizPromise,
    bossPromise,
    schedPromise,
    projectPromise,
    unlockedPromise,
    interviewPromise,
    reportPromise,
  ]);
  if (!userRow) throw new Error("User not found.");

  const { lessons, done, rowsByLesson } = lessonState;
  const lessonRows = [...rowsByLesson.values()];
  const xp = xpEventRows.reduce((sum, r) => sum + Number(r.amount ?? 0), 0);
  const xpLogRows = xpEventRows.slice(0, 15);
  const sideRows = attemptRows.filter((r) => String(r.lesson_id) === "side");
  const career = await computeCareer(userId, {
    lessonRows,
    attemptRows: attemptRows.filter((r) => String(r.kind) === "independent"),
    quizRows,
    projectRows,
    bossRows,
    interviewRows,
    hasReport: reportRows.length > 0,
  });
  const activityDays = activityDaysFromRows(activityRows);
  const prefRow = await dbGet<Row>("preferences", [eq("user_id", userId)]);
  const frozenStored = String(prefRow?.streak_frozen_days ?? "")
    .split(",")
    .map((d) => d.trim())
    .filter(Boolean);
  const freeze = applyStreakFreeze(activityDays, Number(prefRow?.streak_freezes ?? 1), frozenStored, dayKey());
  if (freeze.consumed) {
    await dbUpdate(
      "preferences",
      [eq("user_id", userId)],
      { streak_freezes: freeze.freezesLeft, streak_frozen_days: freeze.frozenDays.join(","), streak_freeze_day: freeze.frozenDays.at(-1) ?? "" }
    );
  }
  const streak = streakInfoFromDays(freeze.days);
  const quests = await listQuests(userId, prefs, {
    xpRows: xpEventRows,
    attemptRows,
    quizRows,
    activityRows,
    lessonRows,
    reviewRows: schedRows,
  });

  const qualified =
    career.evidenceCount.capstonesCompleted >= 3 && career.readiness >= 80 && career.interviewsCompleted >= 2;
  const rank = rankForXp(xp, qualified);
  const now = nowMs();

  const activity = activityRows.map((r) => ({ day: String(r.day), seconds: Number(r.seconds ?? 0), xp: Number(r.xp ?? 0) }));
  const today = dayKey();
  const minutesToday = Math.floor((activity.find((a) => a.day === today)?.seconds ?? 0) / 60);
  const totalMinutes = Math.floor(activity.reduce((sum, a) => sum + a.seconds, 0) / 60);

  const lessonList = Object.values(lessons);
  const lessonsCompleted = lessonList.filter((l) => l.completed).length;
  const overallProgress = Math.round(lessonList.reduce((sum, l) => sum + (l.completed ? 100 : l.mastery), 0) / Math.max(1, lessonList.length));

  const bossPassedSet = new Set(bossRows.map((r) => String(r.boss_id)));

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

  const reviewSchedule: ReviewView[] = schedRows
    .filter((r) => rowsByLesson.has(String(r.lesson_id)) && LESSON_MAP[String(r.lesson_id)])
    .map((r) => ({
      lessonId: String(r.lesson_id),
      title: LESSON_MAP[String(r.lesson_id)].title,
      dueAt: Number(r.due_at),
      intervalDays: Number(r.interval_days),
      reps: Number(r.reps),
    }));
  const dueReviews = reviewSchedule.filter((r) => r.dueAt <= now);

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

  const xpLog = xpLogRows.map((r) => ({ amount: Number(r.amount), reason: String(r.reason), createdAt: Number(r.created_at) }));

  const masteryByConcept = ALL_LESSONS.filter((l) => lessons[l.id].mastery > 0 || lessons[l.id].attempts > 0).map((l) => ({
    concept: l.concepts[0] ?? l.title,
    mastery: lessons[l.id].mastery,
    lessonId: l.id,
    lessonTitle: l.title,
  }));

  const solvedSide = new Set(sideRows.map((r) => String(r.exercise_id)));
  const sideQuests = SIDE_QUESTS.map((s) => ({ id: s.id, solved: solvedSide.has(s.id) }));

  const interviews = interviewRows.map((r) => ({
    id: String(r.id),
    role: String(r.role),
    score: Number(r.score),
    completedAt: r.completed_at != null ? Number(r.completed_at) : null,
  }));
  const reportRow = reportRows[0];

  return {
    user: {
      id: String(userRow.id),
      name: String(userRow.name),
      email: String(userRow.email),
      createdAt: Number(userRow.created_at),
      emailVerified: Number(userRow.email_verified ?? 1) === 1,
    },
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
    catalog: (() => {
      const cat = catalogPayload();
      return { lessons: cat.lessons, projects: cat.projects, bosses: cat.bosses, sides: cat.sides };
    })(),
    dueMistakes: await dueMistakes(userId),
    streakFreezes: freeze.consumed ? freeze.freezesLeft : (prefs.streakFreezes ?? 1),
    portfolioSlug: String(userRow.portfolio_slug ?? ""),
    portfolioPublic: Number(userRow.portfolio_public ?? 0) === 1,
    placementLevel: Number(userRow.placement_level ?? 0),
    onboardingDone: Number(userRow.onboarding_done ?? 0) === 1,
  };
}

export function achievementTitle(id: string): string {
  return ACHIEVEMENT_MAP[id]?.title ?? id;
}

export async function allBossesPassed(userId: string): Promise<Set<string>> {
  const rows = await dbAll<Row>("boss_attempts", [eq("user_id", userId), eq("passed", 1)], { columns: ["boss_id"] });
  return new Set(rows.map((r) => String(r.boss_id)));
}

export function isBoss(id: string): boolean {
  return Boolean(BOSS_MAP[id]);
}
