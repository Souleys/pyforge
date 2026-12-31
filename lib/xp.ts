import { dayKey, getDb, nowMs } from "./db";

/** Award XP once per unique source. Returns the amount actually awarded (0 if already claimed). */
export function applyXp(userId: string, amount: number, reason: string, source: string): number {
  if (amount <= 0) return 0;
  const db = getDb();
  const day = dayKey();
  const existing = db.prepare("SELECT 1 AS x FROM xp_events WHERE user_id = ? AND source = ?").get(userId, source);
  if (existing) return 0;
  const value = Math.round(amount);
  db.prepare(
    "INSERT INTO xp_events (user_id, amount, reason, source, day, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(userId, value, reason, source, day, nowMs());
  db.prepare(
    "INSERT INTO activity_days (user_id, day, seconds, xp) VALUES (?, ?, 0, ?) ON CONFLICT(user_id, day) DO UPDATE SET xp = xp + excluded.xp"
  ).run(userId, day, value);
  return value;
}

/** Add study seconds to today's activity (also marks the day active for streaks). */
export function addActivity(userId: string, seconds: number): void {
  const s = Math.max(0, Math.min(900, Math.round(seconds)));
  const db = getDb();
  const day = dayKey();
  db.prepare(
    "INSERT INTO activity_days (user_id, day, seconds, xp) VALUES (?, ?, ?, 0) ON CONFLICT(user_id, day) DO UPDATE SET seconds = seconds + excluded.seconds"
  ).run(userId, day, s);
}

export function getXpTotal(userId: string): number {
  const row = getDb()
    .prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM xp_events WHERE user_id = ?")
    .get(userId) as { total: number };
  return Number(row.total ?? 0);
}
