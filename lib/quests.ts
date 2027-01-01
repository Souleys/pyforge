import { dbAll, dbCount, dbGet, dbInsertIgnoreMany, dbUpdate, dayKey, eq, gte, nowMs, parseJson, weekKey } from "./db";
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

export async function ensureQuests(userId: string, prefs: PreferencesView): Promise<void> {
  const now = nowMs();
  const today = dayKey();
  const week = weekKey();
  const rows: Record<string, unknown>[] = [];

  const dailies = dailyTemplates(prefs);
  const dIdx = dayNumber(today) % dailies.length;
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

  const wIdx = Math.floor(dayNumber(week) / 7) % WEEKLY_TEMPLATES.length;
  for (let i = 0; i < 2; i++) {
    const t = WEEKLY_TEMPLATES[(wIdx + i) % WEEKLY_TEMPLATES.length];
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

  await dbInsertIgnoreMany("quests", rows, ["id"]);
}

async function metricValue(userId: string, metric: string, meta: Record<string, unknown>): Promise<number> {
  const today = dayKey();
  const week = weekKey();
  const dayStart = startOfDayMs(today);
  const weekStart = startOfDayMs(week);
  const quizPasses = (rows: Row[]): number =>
    rows.filter((r) => Number(r.score ?? 0) / Math.max(1, Number(r.total ?? 1)) >= 0.7).length;
  switch (metric) {
    case "daily_xp": {
      const rows = await dbAll<Row>("xp_events", [eq("user_id", userId), eq("day", today)], { columns: ["amount"] });
      return rows.reduce((sum, r) => sum + Number(r.amount ?? 0), 0);
    }
    case "weekly_xp": {
      const rows = await dbAll<Row>("xp_events", [eq("user_id", userId), gte("day", week)], { columns: ["amount"] });
      return rows.reduce((sum, r) => sum + Number(r.amount ?? 0), 0);
    }
    case "daily_exercises":
      return dbCount("exercise_attempts", [eq("user_id", userId), eq("passed", 1), gte("created_at", dayStart)]);
    case "weekly_independent":
      return dbCount("exercise_attempts", [eq("user_id", userId), eq("kind", "independent"), eq("passed", 1), gte("created_at", weekStart)]);
    case "daily_nohint":
      return dbCount("exercise_attempts", [
        eq("user_id", userId),
        eq("kind", "independent"),
        eq("passed", 1),
        eq("hints_used", 0),
        eq("solution_viewed", 0),
        gte("created_at", dayStart),
      ]);
    case "daily_minutes": {
      const rows = await dbAll<Row>("activity_days", [eq("user_id", userId), eq("day", today)], { columns: ["seconds"] });
      return Math.floor(rows.reduce((sum, r) => sum + Number(r.seconds ?? 0), 0) / 60);
    }
    case "weekly_minutes": {
      const rows = await dbAll<Row>("activity_days", [eq("user_id", userId), gte("day", week)], { columns: ["seconds"] });
      return Math.floor(rows.reduce((sum, r) => sum + Number(r.seconds ?? 0), 0) / 60);
    }
    case "daily_quiz": {
      const rows = await dbAll<Row>("quiz_attempts", [eq("user_id", userId), gte("created_at", dayStart)], { columns: ["score", "total"] });
      return quizPasses(rows);
    }
    case "weekly_quiz": {
      const rows = await dbAll<Row>("quiz_attempts", [eq("user_id", userId), gte("created_at", weekStart)], { columns: ["score", "total"] });
      return quizPasses(rows);
    }
    case "daily_review": {
      const rows = await dbAll<Row>("xp_events", [eq("user_id", userId), eq("day", today)], { columns: ["source"] });
      return rows.filter((r) => String(r.source ?? "").startsWith("review:")).length;
    }
    case "weekly_reviews": {
      const rows = await dbAll<Row>("xp_events", [eq("user_id", userId), gte("day", week)], { columns: ["source"] });
      return rows.filter((r) => String(r.source ?? "").startsWith("review:")).length;
    }
    case "weekly_lessons":
      return dbCount("lesson_progress", [eq("user_id", userId), eq("completed", 1), gte("completed_at", weekStart)]);
    case "side": {
      const sideId = String(meta.sideId ?? "");
      const count = await dbCount("exercise_attempts", [
        eq("user_id", userId),
        eq("lesson_id", "side"),
        eq("exercise_id", sideId),
        eq("passed", 1),
      ]);
      return count > 0 ? 1 : 0;
    }
    default:
      return 0;
  }
}

export async function listQuests(userId: string, prefs: PreferencesView): Promise<QuestView[]> {
  await ensureQuests(userId, prefs);
  const now = nowMs();
  const allRows = await dbAll<Row>("quests", [eq("user_id", userId)]);
  const rows = allRows.filter((r) => Number(r.expires_at) === 0 || Number(r.expires_at) > now);
  const kindOrder: Record<string, number> = { daily: 0, weekly: 1 };
  rows.sort(
    (a, b) =>
      (kindOrder[String(a.kind)] ?? 2) - (kindOrder[String(b.kind)] ?? 2) || Number(a.created_at ?? 0) - Number(b.created_at ?? 0)
  );
  return Promise.all(
    rows.map(async (r) => {
      const meta = parseJson<Record<string, unknown>>(String(r.meta_json ?? "{}"), {});
      const progress = await metricValue(userId, String(meta.metric ?? "side"), meta);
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
    })
  );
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
  const progress = await metricValue(userId, String(meta.metric ?? "side"), meta);
  if (progress < Number(row.target)) return { ok: false, error: "Quest is not complete yet.", xp: 0, newAchievements: [] };
  await dbUpdate("quests", [eq("id", questId), eq("user_id", userId)], { claimed_at: nowMs() });
  const xp = await applyXp(userId, Number(row.xp), `Quest: ${row.title}`, `quest:${questId}`);
  const newAchievements = await evaluateAchievements(userId);
  return { ok: true, xp, newAchievements, message: `Quest complete: +${xp} XP` };
}
