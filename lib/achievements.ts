import { dayKey, getDb, nowMs } from "./db";
import { longestStreakFromDays, streakFromDays } from "./gamification";
import { ALL_LESSONS, PROJECT_MAP } from "./curriculum";

type Row = Record<string, unknown>;

export function activityDays(userId: string): string[] {
  const rows = getDb()
    .prepare("SELECT day FROM activity_days WHERE user_id = ? AND (seconds > 0 OR xp > 0) ORDER BY day")
    .all(userId) as Row[];
  return rows.map((r) => String(r.day));
}

export function streakInfo(userId: string): { streak: number; longest: number; activeToday: boolean } {
  const days = activityDays(userId);
  const today = dayKey();
  const yesterday = dayKey(Date.now(), -1);
  const streak = streakFromDays(days, today, yesterday);
  const longest = Math.max(streak, longestStreakFromDays(days));
  return { streak, longest, activeToday: days.includes(today) };
}

function count(db: ReturnType<typeof getDb>, sql: string, ...params: (string | number)[]): number {
  const row = db.prepare(sql).get(...params) as Row | undefined;
  return Number(Object.values(row ?? {})[0] ?? 0);
}

/** Unlock any achievements whose conditions are now demonstrated. Returns newly unlocked ids. */
export function evaluateAchievements(userId: string): string[] {
  const db = getDb();
  const xp = count(db, "SELECT COALESCE(SUM(amount), 0) AS t FROM xp_events WHERE user_id = ?", userId);
  const doneRows = db.prepare("SELECT lesson_id FROM lesson_progress WHERE user_id = ? AND completed = 1").all(userId) as Row[];
  const done = new Set(doneRows.map((r) => String(r.lesson_id)));
  const cleanZeroHint = db
    .prepare(
      "SELECT DISTINCT lesson_id FROM exercise_attempts WHERE user_id = ? AND kind = 'independent' AND passed = 1 AND solution_viewed = 0 AND hints_used = 0"
    )
    .all(userId) as Row[];
  const cleanLoose = db
    .prepare(
      "SELECT DISTINCT lesson_id FROM exercise_attempts WHERE user_id = ? AND kind = 'independent' AND passed = 1 AND solution_viewed = 0 AND hints_used <= 1"
    )
    .all(userId) as Row[];
  const cleanLooseCount = cleanLoose.filter((r) => r.lesson_id !== "side").length;
  const projectRows = db.prepare("SELECT project_id, repo_url FROM project_progress WHERE user_id = ? AND status = 'completed'").all(userId) as Row[];
  const bossCount = count(db, "SELECT COUNT(DISTINCT boss_id) AS c FROM boss_attempts WHERE user_id = ? AND passed = 1", userId);
  const quizPass = count(db, "SELECT COUNT(*) AS c FROM quiz_attempts WHERE user_id = ? AND CAST(score AS REAL) / total >= 0.7", userId);
  const interviewRows = db.prepare("SELECT score FROM interviews WHERE user_id = ? AND status = 'completed'").all(userId) as Row[];
  const reportCount = count(db, "SELECT COUNT(*) AS c FROM career_reports WHERE user_id = ?", userId);
  const activityCount = count(db, "SELECT COUNT(*) AS c FROM exercise_attempts WHERE user_id = ?", userId) +
    count(db, "SELECT COUNT(*) AS c FROM xp_events WHERE user_id = ? AND source LIKE 'lesson:%:ex:%'", userId);
  const debugQuestCount = count(
    db,
    "SELECT COUNT(*) AS c FROM quests WHERE user_id = ? AND kind = 'side' AND claimed_at IS NOT NULL AND id LIKE '%:sq-debug%'",
    userId
  );
  const { streak, longest } = streakInfo(userId);
  const bestStreak = Math.max(streak, longest);

  const levelsDone = (maxLevel: number) => {
    const ls = ALL_LESSONS.filter((l) => l.level <= maxLevel);
    return ls.length > 0 && ls.every((l) => done.has(l.id));
  };
  const hasCapstone = projectRows.some((p) => PROJECT_MAP[String(p.project_id)]?.kind === "capstone");
  const hasRepo = projectRows.some((p) => String(p.repo_url ?? "").trim().length > 0);

  const rules: Record<string, boolean> = {
    first_program: activityCount > 0,
    first_quiz: quizPass > 0,
    first_lesson: done.size > 0,
    first_loop: done.has("l2-4"),
    first_function: done.has("l4-1"),
    no_hint_solve: cleanLoose.length > 0 && cleanZeroHint.filter((r) => r.lesson_id !== "side").length > 0,
    independent_five: cleanLooseCount >= 5,
    debugger: debugQuestCount > 0,
    first_project: projectRows.length > 0,
    first_database: done.has("l7-2"),
    first_api: done.has("l8-1"),
    first_github: hasRepo,
    first_tests: done.has("l9-1"),
    boss_slayer: bossCount >= 1,
    boss_three: bossCount >= 3,
    level_five: levelsDone(5),
    streak_3: bestStreak >= 3,
    streak_7: bestStreak >= 7,
    streak_30: bestStreak >= 30,
    xp_1000: xp >= 1000,
    xp_5000: xp >= 5000,
    first_capstone: hasCapstone,
    first_interview: interviewRows.length >= 1,
    interview_ace: interviewRows.some((r) => Number(r.score) >= 80),
    report_ready: reportCount >= 1,
    all_core: levelsDone(10),
  };

  const owned = new Set(
    (db.prepare("SELECT achievement_id FROM achievements WHERE user_id = ?").all(userId) as Row[]).map((r) =>
      String(r.achievement_id)
    )
  );
  const unlocked: string[] = [];
  const insert = db.prepare("INSERT OR IGNORE INTO achievements (user_id, achievement_id, unlocked_at) VALUES (?, ?, ?)");
  for (const [id, condition] of Object.entries(rules)) {
    if (condition && !owned.has(id)) {
      insert.run(userId, id, nowMs());
      unlocked.push(id);
    }
  }
  return unlocked;
}
