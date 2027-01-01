import { dbAll, dbGet, dbInsertIgnoreMany, dbUpdate, dayKey, eq, gte, nowMs, parseJson, weekKey } from "./db";
import { SIDE_QUESTS } from "./curriculum";
import { applyXp } from "./xp";
import { evaluateAchievements } from "./achievements";
import type { PreferencesView, QuestView } from "./types";

type Row = Record<string, unknown>;

type Template = { metric: string; title: string; description: string; target: number };

const DAILY_GOAL_XP = 40;

function dailyTemplates(prefs: PreferencesView): Template[] {
  return [
    { metric: "daily_xp", title: "Warm up", description: `Earn ${DAILY_GOAL_XP} XP today`, target: DAILY_GOAL_XP },
    { metric: "daily_exercises", title: "Hands on keyboard", description: "Solve 1 graded exercise today", target: 1 },
    { metric: "daily_nohint", title: "Stand on your own", description: "Solve 1 independent challenge with no hints or solution today", target: 1 },
    { metric: "daily_minutes", title: "Focus session", description: `Study for ${prefs.dailyGoalMinutes} minutes today`, target: Math.max(5, prefs.dailyGoalMinutes) },
    { metric: "daily_quiz", title: "Check your knowledge", description: "Pass 1 knowledge check today (70% or more)", target: 1 },
    { metric: "daily_review", title: "Reinforce", description: "Complete 1 review of an earlier lesson today", target: 1 },
  ];
}

const WEEKLY_TEMPLATES: Template[] = [
  { metric: "weekly_independent", title: "Weekly challenge: independent streak", description: "Solve 5 independent challenges this week", target: 5 },
  { metric: "weekly_xp", title: "Weekly challenge: XP sprint", description: "Earn 300 XP this week", target: 300 },
  { metric: "weekly_lessons", title: "Weekly challenge: finish lessons", description: "Complete 2 lessons this week", target: 2 },
  { metric: "weekly_quiz", title: "Weekly challenge: quiz master", description: "Pass 3 knowledge checks this week", target: 3 },
  { metric: "weekly_reviews", title: "Weekly challenge: spaced practice", description: "Complete 3 reviews this week", target: 3 },
  { metric: "weekly_minutes", title: "Weekly challenge: study habit", description: "Study for 5 daily goals this week", target: 5 },
];

function dayNumber(dateStr: string): number {
  return Math.floor(new Date(dateStr + "T12:00:00").getTime() / 86400000);
}

function endOfDayMs(dateStr: string): number {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + 1);
  return d.getTime();
}

function startOfDayMs(dateStr: string): number {
  return new Date(dateStr + "T00:00:00").getTime();
}

/** All quest rows that should exist for the current day, week and side quests. */
function buildQuestRows(
  userId: string,
  prefs: PreferencesView,
  now: number,
  reviews: { due: number; scheduled: number }
): Record<string, unknown>[] {
  const today = dayKey();
  const week = weekKey();
  const rows: Record<string, unknown>[] = [];

  const dailies = dailyTemplates(prefs).filter((t) => t.metric !== "daily_review" || reviews.due > 0);
  const dIdx = dayNumber(today) % Math.max(1, dailies.length);
  for (let i = 0; i < 3; i++) {
    const t = dailies[(dIdx + i) % dailies.length];
    const id = `${userId}:daily:${today}:${t.metric}`;
    rows.push({
      id,
      user_id: userId,
      kind: "daily",
      title: t.title,
      description: t.description,
      target: t.target,
      xp: 30,
      meta_json: JSON.stringify({ metric: t.metric }),
      expires_at: endOfDayMs(today),
      created_at: now,
    });
  }

  const weekly = WEEKLY_TEMPLATES.filter((t) => t.metric !== "weekly_reviews" || reviews.scheduled > 0);
  const wIdx = Math.floor(dayNumber(week) / 7) % Math.max(1, weekly.length);
  for (let i = 0; i < 2; i++) {
    const t = weekly[(wIdx + i) % weekly.length];
    const target = t.metric === "weekly_minutes" ? Math.max(25, prefs.dailyGoalMinutes * 5) : t.target;
    const description = t.metric === "weekly_minutes" ? `Study for ${target} minutes this week` : t.description;
    const id = `${userId}:weekly:${week}:${t.metric}`;
    const weekEnd = endOfDayMs(week) + 6 * 86400000;
    rows.push({
      id,
      user_id: userId,
      kind: "weekly",
      title: t.title,
      description,
      target,
      xp: 100,
      meta_json: JSON.stringify({ metric: t.metric }),
      expires_at: weekEnd,
      created_at: now,
    });
  }

  for (const side of SIDE_QUESTS) {
    const id = `${userId}:side:${side.id}`;
    rows.push({
      id,
      user_id: userId,
      kind: "side",
      title: side.title,
      description: side.tagline,
      target: 1,
      xp: side.xp,
      meta_json: JSON.stringify({ sideId: side.id, difficulty: side.difficulty, questKind: side.kind }),
      expires_at: 0,
      created_at: now,
    });
  }

  return rows;
}

/** Rows already loaded by getState, so quest progress does not query them again. */
type QuestPreload = {
  xpRows?: Row[];
  attemptRows?: Row[];
  quizRows?: Row[];
  activityRows?: Row[];
  lessonRows?: Row[];
  reviewRows?: Row[];
};

async function reviewAvailability(userId: string, preload?: QuestPreload): Promise<{ due: number; scheduled: number }> {
  const rows = preload?.reviewRows ?? (await dbAll<Row>("review_schedule", [eq("user_id", userId)], { columns: ["due_at"] }));
  const now = nowMs();
  return {
    scheduled: rows.length,
    due: rows.filter((r) => Number(r.due_at ?? 0) <= now).length,
  };
}

type MetricInputs = {
  xpRows: Row[];
  attemptRows: Row[];
  quizRows: Row[];
  activityRows: Row[];
  lessonRows: Row[];
};

async function loadMetricInputs(userId: string, metrics: Set<string>, preload?: QuestPreload): Promise<MetricInputs> {
  const week = weekKey();
  const weekStart = startOfDayMs(week);
  const wantsXp =
    metrics.has("daily_xp") || metrics.has("weekly_xp") || metrics.has("daily_review") || metrics.has("weekly_reviews");
  const wantsAttempts =
    metrics.has("daily_exercises") || metrics.has("weekly_independent") || metrics.has("daily_nohint") || metrics.has("side");
  const wantsQuiz = metrics.has("daily_quiz") || metrics.has("weekly_quiz");
  const wantsActivity = metrics.has("daily_minutes") || metrics.has("weekly_minutes");
  const wantsLessons = metrics.has("weekly_lessons");

  const [xpRows, attemptRows, quizRows, activityRows, lessonRows] = await Promise.all([
    wantsXp
      ? (preload?.xpRows ?? dbAll<Row>("xp_events", [eq("user_id", userId), gte("day", week)], { columns: ["day", "amount", "source"] }))
      : Promise.resolve<Row[]>([]),
    wantsAttempts
      ? (preload?.attemptRows ??
        dbAll<Row>("exercise_attempts", [eq("user_id", userId), eq("passed", 1)], {
          columns: ["lesson_id", "exercise_id", "kind", "hints_used", "solution_viewed", "created_at"],
        }))
      : Promise.resolve<Row[]>([]),
    wantsQuiz
      ? (preload?.quizRows ??
        dbAll<Row>("quiz_attempts", [eq("user_id", userId), gte("created_at", weekStart)], { columns: ["score", "total", "created_at"] }))
      : Promise.resolve<Row[]>([]),
    wantsActivity
      ? (preload?.activityRows ?? dbAll<Row>("activity_days", [eq("user_id", userId)], { columns: ["day", "seconds"] }))
      : Promise.resolve<Row[]>([]),
    wantsLessons
      ? (preload?.lessonRows ?? dbAll<Row>("lesson_progress", [eq("user_id", userId), eq("completed", 1)], { columns: ["completed", "completed_at"] }))
      : Promise.resolve<Row[]>([]),
  ]);
  return { xpRows, attemptRows, quizRows, activityRows, lessonRows };
}

function metricFromInputs(metric: string, meta: Record<string, unknown>, inputs: MetricInputs): number {
  const today = dayKey();
  const week = weekKey();
  const dayStart = startOfDayMs(today);
  const weekStart = startOfDayMs(week);
  const passedQuiz = (r: Row) => Number(r.score ?? 0) / Math.max(1, Number(r.total ?? 1)) >= 0.7;
  switch (metric) {
    case "daily_xp":
      return inputs.xpRows.filter((r) => String(r.day) === today).reduce((sum, r) => sum + Number(r.amount ?? 0), 0);
    case "weekly_xp":
      return inputs.xpRows.filter((r) => String(r.day) >= week).reduce((sum, r) => sum + Number(r.amount ?? 0), 0);
    case "daily_exercises":
      return inputs.attemptRows.filter((r) => Number(r.created_at ?? 0) >= dayStart).length;
    case "weekly_independent":
      return inputs.attemptRows.filter((r) => String(r.kind) === "independent" && Number(r.created_at ?? 0) >= weekStart).length;
    case "daily_nohint":
      return inputs.attemptRows.filter(
        (r) =>
          String(r.kind) === "independent" &&
          Number(r.hints_used ?? 0) === 0 &&
          Number(r.solution_viewed ?? 0) === 0 &&
          Number(r.created_at ?? 0) >= dayStart
      ).length;
    case "daily_minutes":
      return Math.floor(
        inputs.activityRows.filter((r) => String(r.day) === today).reduce((sum, r) => sum + Number(r.seconds ?? 0), 0) / 60
      );
    case "weekly_minutes":
      return Math.floor(
        inputs.activityRows.filter((r) => String(r.day) >= week).reduce((sum, r) => sum + Number(r.seconds ?? 0), 0) / 60
      );
    case "daily_quiz":
      return inputs.quizRows.filter((r) => Number(r.created_at ?? 0) >= dayStart && passedQuiz(r)).length;
    case "weekly_quiz":
      return inputs.quizRows.filter((r) => Number(r.created_at ?? 0) >= weekStart && passedQuiz(r)).length;
    case "daily_review":
      return inputs.xpRows.filter((r) => String(r.day) === today && String(r.source ?? "").startsWith("review:")).length;
    case "weekly_reviews":
      return inputs.xpRows.filter((r) => String(r.day) >= week && String(r.source ?? "").startsWith("review:")).length;
    case "weekly_lessons":
      return inputs.lessonRows.filter(
        (r) => Number(r.completed ?? 0) === 1 && r.completed_at != null && Number(r.completed_at) >= weekStart
      ).length;
    case "side": {
      const sideId = String(meta.sideId ?? "");
      return inputs.attemptRows.some((r) => String(r.lesson_id) === "side" && String(r.exercise_id) === sideId) ? 1 : 0;
    }
    default:
      return 0;
  }
}

export async function listQuests(userId: string, prefs: PreferencesView, preload?: QuestPreload): Promise<QuestView[]> {
  const now = nowMs();
  const reviews = await reviewAvailability(userId, preload);
  let allRows = await dbAll<Row>("quests", [eq("user_id", userId)]);
  const existingIds = new Set(allRows.map((r) => String(r.id)));
  const wanted = buildQuestRows(userId, prefs, now, reviews);
  const missing = wanted.filter((r) => !existingIds.has(String(r.id)));
  if (missing.length > 0) {
    // Only insert quests that are new (first load, new day, new week, new side quest).
    await dbInsertIgnoreMany("quests", missing, ["id"]);
    allRows = await dbAll<Row>("quests", [eq("user_id", userId)]);
  }

  const rows = allRows.filter((r) => {
    if (!(Number(r.expires_at) === 0 || Number(r.expires_at) > now)) return false;
    const meta = parseJson<Record<string, unknown>>(String(r.meta_json ?? "{}"), {});
    const metric = String(meta.metric ?? "");
    // Hide a review quest that was created before any review existed or became due.
    if (metric === "daily_review" && reviews.due === 0 && (r.claimed_at === null || r.claimed_at === undefined)) return false;
    if (metric === "weekly_reviews" && reviews.scheduled === 0 && (r.claimed_at === null || r.claimed_at === undefined)) return false;
    return true;
  });
  const kindOrder: Record<string, number> = { daily: 0, weekly: 1 };
  rows.sort(
    (a, b) =>
      (kindOrder[String(a.kind)] ?? 2) - (kindOrder[String(b.kind)] ?? 2) || Number(a.created_at ?? 0) - Number(b.created_at ?? 0)
  );

  const parsed = rows.map((r) => ({ row: r, meta: parseJson<Record<string, unknown>>(String(r.meta_json ?? "{}"), {}) }));
  const metrics = new Set(parsed.map((p) => String(p.meta.metric ?? "side")));
  const inputs = await loadMetricInputs(userId, metrics, preload);

  return parsed.map(({ row: r, meta }) => {
    const progress = metricFromInputs(String(meta.metric ?? "side"), meta, inputs);
    const target = Number(r.target);
    return {
      id: String(r.id),
      kind: r.kind as QuestView["kind"],
      title: String(r.title),
      description: String(r.description),
      target,
      progress: Math.min(target, progress),
      xp: Number(r.xp),
      claimed: r.claimed_at !== null && r.claimed_at !== undefined,
      complete: progress >= target,
      expiresAt: Number(r.expires_at),
      meta,
    };
  });
}

export async function claimQuest(
  userId: string,
  questId: string
): Promise<{ ok: boolean; error?: string; xp: number; newAchievements: string[]; message?: string }> {
  const row = await dbGet<Row>("quests", [eq("id", questId), eq("user_id", userId)]);
  if (!row) return { ok: false, error: "Quest not found.", xp: 0, newAchievements: [] };
  if (row.claimed_at !== null && row.claimed_at !== undefined) return { ok: false, error: "Quest already claimed.", xp: 0, newAchievements: [] };
  const expires = Number(row.expires_at);
  if (expires > 0 && expires <= nowMs()) return { ok: false, error: "This quest has expired.", xp: 0, newAchievements: [] };
  const meta = parseJson<Record<string, unknown>>(String(row.meta_json ?? "{}"), {});
  const metric = String(meta.metric ?? "side");
  const inputs = await loadMetricInputs(userId, new Set([metric]));
  const progress = metricFromInputs(metric, meta, inputs);
  if (progress < Number(row.target)) return { ok: false, error: "Quest is not complete yet.", xp: 0, newAchievements: [] };
  await dbUpdate("quests", [eq("id", questId), eq("user_id", userId)], { claimed_at: nowMs() });
  const xp = await applyXp(userId, Number(row.xp), `Quest: ${row.title}`, `quest:${questId}`);
  const newAchievements = await evaluateAchievements(userId);
  return { ok: true, xp, newAchievements, message: `Quest complete: +${xp} XP` };
}
