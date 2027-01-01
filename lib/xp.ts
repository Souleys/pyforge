import { dbAll, dbGet, dbInsertIgnore, dbUpdate, dayKey, eq, nowMs } from "./db";

/** Award XP once per unique source. Returns the amount actually awarded (0 if already claimed). */
export async function applyXp(userId: string, amount: number, reason: string, source: string): Promise<number> {
  if (amount <= 0) return 0;
  const value = Math.round(amount);
  const day = dayKey();
  const inserted = await dbInsertIgnore(
    "xp_events",
    { user_id: userId, amount: value, reason, source, day, created_at: nowMs() },
    ["user_id", "source"]
  );
  if (!inserted) return 0;
  const activity = await dbGet<{ xp?: number }>("activity_days", [eq("user_id", userId), eq("day", day)]);
  if (activity) {
    await dbUpdate("activity_days", [eq("user_id", userId), eq("day", day)], { xp: Number(activity.xp ?? 0) + value });
  } else {
    await dbInsertIgnore("activity_days", { user_id: userId, day, seconds: 0, xp: value }, ["user_id", "day"]);
  }
  return value;
}

/** Add study seconds to today's activity (also marks the day active for streaks). */
export async function addActivity(userId: string, seconds: number): Promise<void> {
  const s = Math.max(0, Math.min(900, Math.round(seconds)));
  const day = dayKey();
  const activity = await dbGet<{ seconds?: number }>("activity_days", [eq("user_id", userId), eq("day", day)]);
  if (activity) {
    await dbUpdate("activity_days", [eq("user_id", userId), eq("day", day)], { seconds: Number(activity.seconds ?? 0) + s });
  } else {
    await dbInsertIgnore("activity_days", { user_id: userId, day, seconds: s, xp: 0 }, ["user_id", "day"]);
  }
}

export async function getXpTotal(userId: string): Promise<number> {
  const rows = await dbAll<{ amount: number }>("xp_events", [eq("user_id", userId)], { columns: ["amount"] });
  return rows.reduce((sum, r) => sum + Number(r.amount ?? 0), 0);
}
