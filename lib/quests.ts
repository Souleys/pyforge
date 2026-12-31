import { dayKey, getDb, nowMs, parseJson, weekKey } from "./db";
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

export function ensureQuests(userId: string, prefs: PreferencesView): void {
  const db = getDb();
  const now = nowMs();
  const today = dayKey();
  const week = weekKey();
  const insert = db.prepare(
    "INSERT OR IGNORE INTO quests (id, user_id, kind, title, description, target, xp, meta_json, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );

  const dailies = dailyTemplates(prefs);
  const dIdx = dayNumber(today) % dailies.length;
  for (let i = 0; i < 3; i++) {
    const t = dailies[(dIdx + i) % dailies.length];
    const id = `${userId}:daily:${today}:${t.metric}`;
    insert.run(id, userId, "daily", t.title, t.description, t.target, 30, JSON.stringify({ metric: t.metric }), endOfDayMs(today), now);
  }

  const wIdx = Math.floor(dayNumber(week) / 7) % WEEKLY_TEMPLATES.length;
  for (let i = 0; i < 2; i++) {
    const t = WEEKLY_TEMPLATES[(wIdx + i) % WEEKLY_TEMPLATES.length];
    const target = t.metric === "weekly_minutes" ? Math.max(25, prefs.dailyGoalMinutes * 5) : t.target;
    const description = t.metric === "weekly_minutes" ? `Study for ${target} minutes this week` : t.description;
    const id = `${userId}:weekly:${week}:${t.metric}`;
    const weekEnd = endOfDayMs(week) + 6 * 86400000;
    insert.run(id, userId, "weekly", t.title, description, target, 100, JSON.stringify({ metric: t.metric }), weekEnd, now);
  }

  for (const side of SIDE_QUESTS) {
    const id = `${userId}:side:${side.id}`;
    insert.run(id, userId, "side", side.title, side.tagline, 1, side.xp, JSON.stringify({ sideId: side.id, difficulty: side.difficulty, questKind: side.kind }), 0, now);
  }
}

function metricValue(userId: string, kind: string, metric: string, meta: Record<string, unknown>): number {
  const db = getDb();
  const today = dayKey();
  const week = weekKey();
  const dayStart = startOfDayMs(today);
  const weekStart = startOfDayMs(week);
  const n = (sql: string, ...params: (string | number)[]) => {
    const row = db.prepare(sql).get(...params) as Row | undefined;
    return Number(Object.values(row ?? {})[0] ?? 0);
  };
  switch (metric) {
    case "daily_xp":
      return n("SELECT COALESCE(SUM(amount), 0) AS v FROM xp_events WHERE user_id = ? AND day = ?", userId, today);
    case "weekly_xp":
      return n("SELECT COALESCE(SUM(amount), 0) AS v FROM xp_events WHERE user_id = ? AND day >= ?", userId, week);
    case "daily_exercises":
      return n("SELECT COUNT(*) AS v FROM exercise_attempts WHERE user_id = ? AND passed = 1 AND created_at >= ?", userId, dayStart);
    case "weekly_independent":
      return n("SELECT COUNT(*) AS v FROM exercise_attempts WHERE user_id = ? AND kind = 'independent' AND passed = 1 AND created_at >= ?", userId, weekStart);
    case "daily_nohint":
      return n("SELECT COUNT(*) AS v FROM exercise_attempts WHERE user_id = ? AND kind = 'independent' AND passed = 1 AND hints_used = 0 AND solution_viewed = 0 AND created_at >= ?", userId, dayStart);
    case "daily_minutes":
      return Math.floor(n("SELECT COALESCE(SUM(seconds), 0) AS v FROM activity_days WHERE user_id = ? AND day = ?", userId, today) / 60);
    case "weekly_minutes":
      return Math.floor(n("SELECT COALESCE(SUM(seconds), 0) AS v FROM activity_days WHERE user_id = ? AND day >= ?", userId, week) / 60);
    case "daily_quiz":
      return n("SELECT COUNT(*) AS v FROM quiz_attempts WHERE user_id = ? AND created_at >= ? AND CAST(score AS REAL) / MAX(total, 1) >= 0.7", userId, dayStart);
    case "weekly_quiz":
      return n("SELECT COUNT(*) AS v FROM quiz_attempts WHERE user_id = ? AND created_at >= ? AND CAST(score AS REAL) / MAX(total, 1) >= 0.7", userId, weekStart);
    case "daily_review":
      return n("SELECT COUNT(*) AS v FROM xp_events WHERE user_id = ? AND source LIKE 'review:%' AND day = ?", userId, today);
    case "weekly_reviews":
      return n("SELECT COUNT(*) AS v FROM xp_events WHERE user_id = ? AND source LIKE 'review:%' AND day >= ?", userId, week);
    case "weekly_lessons":
      return n("SELECT COUNT(*) AS v FROM lesson_progress WHERE user_id = ? AND completed = 1 AND completed_at >= ?", userId, weekStart);
    case "side": {
      const sideId = String(meta.sideId ?? "");
      return n("SELECT COUNT(*) AS v FROM exercise_attempts WHERE user_id = ? AND lesson_id = 'side' AND exercise_id = ? AND passed = 1", userId, sideId) > 0 ? 1 : 0;
    }
    default:
      return 0;
  }
}

export function listQuests(userId: string, prefs: PreferencesView): QuestView[] {
  ensureQuests(userId, prefs);
  const db = getDb();
  const now = nowMs();
  const rows = db
    .prepare("SELECT * FROM quests WHERE user_id = ? AND (expires_at = 0 OR expires_at > ?) ORDER BY CASE kind WHEN 'daily' THEN 0 WHEN 'weekly' THEN 1 ELSE 2 END, created_at")
    .all(userId, now) as Row[];
  return rows.map((r) => {
    const meta = parseJson<Record<string, unknown>>(String(r.meta_json ?? "{}"), {});
    const progress = metricValue(userId, String(r.kind), String(meta.metric ?? "side"), meta);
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

export function claimQuest(userId: string, questId: string): { ok: boolean; error?: string; xp: number; newAchievements: string[]; message?: string } {
  const db = getDb();
  const row = db.prepare("SELECT * FROM quests WHERE id = ? AND user_id = ?").get(questId, userId) as Row | undefined;
  if (!row) return { ok: false, error: "Quest not found.", xp: 0, newAchievements: [] };
  if (row.claimed_at !== null && row.claimed_at !== undefined) return { ok: false, error: "Quest already claimed.", xp: 0, newAchievements: [] };
  const expires = Number(row.expires_at);
  if (expires > 0 && expires <= nowMs()) return { ok: false, error: "This quest has expired.", xp: 0, newAchievements: [] };
  const meta = parseJson<Record<string, unknown>>(String(row.meta_json ?? "{}"), {});
  const progress = metricValue(userId, String(row.kind), String(meta.metric ?? "side"), meta);
  if (progress < Number(row.target)) return { ok: false, error: "Quest is not complete yet.", xp: 0, newAchievements: [] };
  db.prepare("UPDATE quests SET claimed_at = ? WHERE id = ? AND user_id = ?").run(nowMs(), questId, userId);
  const xp = applyXp(userId, Number(row.xp), `Quest: ${row.title}`, `quest:${questId}`);
  const newAchievements = evaluateAchievements(userId);
  return { ok: true, xp, newAchievements, message: `Quest complete: +${xp} XP` };
}
