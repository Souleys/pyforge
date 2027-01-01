import { dbAll, dbCount, dbGet, dbInsertIgnore, dayKey, eq } from "./db";
import { longestStreakFromDays, streakFromDays } from "./gamification";
import { ALL_LESSONS, PROJECT_MAP } from "./curriculum";

type Row = Record<string, unknown>;

export function activityDaysFromRows(rows: Row[]): string[] {
  return rows
    .filter((r) => Number(r.seconds ?? 0) > 0 || Number(r.xp ?? 0) > 0)
    .map((r) => String(r.day))
    .sort();
}

export function streakInfoFromDays(days: string[]): { streak: number; longest: number; activeToday: boolean } {
  const today = dayKey();
  const yesterday = dayKey(Date.now(), -1);
  const streak = streakFromDays(days, today, yesterday);
  const longest = Math.max(streak, longestStreakFromDays(days));
  return { streak, longest, activeToday: days.includes(today) };
}

async function streakInfo(userId: string): Promise<{ streak: number; longest: number; activeToday: boolean }> {
  const rows = await dbAll<Row>("activity_days", [eq("user_id", userId)]);
  return streakInfoFromDays(activityDaysFromRows(rows));
}

/** Unlock any achievements whose conditions are now demonstrated. Returns newly unlocked ids. */
export async function evaluateAchievements(userId: string): Promise<string[]> {
  const [xpRows, doneRows, attemptRows, projectRows, bossRows, quizRows, interviewRows, reportCount, exAttemptCount, exXpRows, questRows, streak] =
    await Promise.all([
      dbAll<Row>("xp_events", [eq("user_id", userId)], { columns: ["amount"] }),
      dbAll<Row>("lesson_progress", [eq("user_id", userId), eq("completed", 1)], { columns: ["lesson_id"] }),
      dbAll<Row>("exercise_attempts", [eq("user_id", userId), eq("kind", "independent"), eq("passed", 1), eq("solution_viewed", 0)], {
        columns: ["lesson_id", "hints_used"],
      }),
      dbAll<Row>("project_progress", [eq("user_id", userId), eq("status", "completed")], { columns: ["project_id", "repo_url"] }),
      dbAll<Row>("boss_attempts", [eq("user_id", userId), eq("passed", 1)], { columns: ["boss_id"] }),
      dbAll<Row>("quiz_attempts", [eq("user_id", userId)], { columns: ["score", "total"] }),
      dbAll<Row>("interviews", [eq("user_id", userId), eq("status", "completed")], { columns: ["score"] }),
      dbCount("career_reports", [eq("user_id", userId)]),
      dbCount("exercise_attempts", [eq("user_id", userId)]),
      dbAll<Row>("xp_events", [eq("user_id", userId)], { columns: ["source"] }),
      dbAll<Row>("quests", [eq("user_id", userId)], { columns: ["id", "kind", "claimed_at"] }),
      streakInfo(userId),
    ]);

  const xp = xpRows.reduce((sum, r) => sum + Number(r.amount ?? 0), 0);
  const done = new Set(doneRows.map((r) => String(r.lesson_id)));
  const zeroHintLessons = new Set(attemptRows.filter((r) => Number(r.hints_used) === 0).map((r) => String(r.lesson_id)));
  const looseLessons = new Set(attemptRows.filter((r) => Number(r.hints_used) <= 1).map((r) => String(r.lesson_id)));
  const cleanLooseCount = [...looseLessons].filter((id) => id !== "side").length;
  const bossCount = new Set(bossRows.map((r) => String(r.boss_id))).size;
  const quizPass = quizRows.filter((r) => Number(r.score) / Math.max(1, Number(r.total)) >= 0.7).length;
  const interviewCount = interviewRows.length;
  const interviewAce = interviewRows.some((r) => Number(r.score ?? 0) >= 80);
  const activityCount =
    exAttemptCount + exXpRows.filter((r) => String(r.source ?? "").startsWith("lesson:") && String(r.source ?? "").includes(":ex:")).length;
  const debugQuestCount = questRows.filter(
    (r) => String(r.kind) === "side" && r.claimed_at !== null && r.claimed_at !== undefined && String(r.id).includes(":sq-debug")
  ).length;
  const { streak: currentStreak, longest } = streak;
  const bestStreak = Math.max(currentStreak, longest);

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
    no_hint_solve: looseLessons.size > 0 && [...zeroHintLessons].some((id) => id !== "side"),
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
    first_interview: interviewCount >= 1,
    interview_ace: interviewAce,
    report_ready: reportCount >= 1,
    all_core: levelsDone(10),
  };

  const ownedRows = await dbAll<Row>("achievements", [eq("user_id", userId)], { columns: ["achievement_id"] });
  const owned = new Set(ownedRows.map((r) => String(r.achievement_id)));
  const unlocked: string[] = [];
  for (const [id, condition] of Object.entries(rules)) {
    if (condition && !owned.has(id)) {
      const inserted = await dbInsertIgnore("achievements", { user_id: userId, achievement_id: id, unlocked_at: Date.now() }, ["user_id", "achievement_id"]);
      if (inserted) unlocked.push(id);
    }
  }
  return unlocked;
}
