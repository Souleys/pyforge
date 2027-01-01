// Data access layer for PyForge.
//
// Local development: SUPABASE_URL is unset, so data is stored in a local SQLite
// file at DATA_DIR/pyforge.db (node:sqlite, loaded lazily).
// Hosted/Vercel: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set, so data is
// stored in Supabase Postgres through its REST API. The service role key is a
// server-only secret and bypasses Row Level Security. Never import this module
// from client components.
import fs from "node:fs";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { createClient } from "@supabase/supabase-js";

export type Row = Record<string, unknown>;
export type SqlValue = string | number | null;

export type CondOp = "eq" | "neq" | "lt" | "lte" | "gt" | "gte" | "in";
export type Cond = { col: string; op: CondOp; value: SqlValue | SqlValue[] };
export type Order = { col: string; asc?: boolean };
export type AllOptions = { columns?: string[]; order?: Order[]; limit?: number };

export const eq = (col: string, value: SqlValue): Cond => ({ col, op: "eq", value });
export const neq = (col: string, value: SqlValue): Cond => ({ col, op: "neq", value });
export const lt = (col: string, value: SqlValue): Cond => ({ col, op: "lt", value });
export const lte = (col: string, value: SqlValue): Cond => ({ col, op: "lte", value });
export const gt = (col: string, value: SqlValue): Cond => ({ col, op: "gt", value });
export const gte = (col: string, value: SqlValue): Cond => ({ col, op: "gte", value });
export const inList = (col: string, values: SqlValue[]): Cond => ({ col, op: "in", value: values });

export type NewRow = Record<string, unknown>;

const PRIMARY_KEYS: Record<string, string[]> = {
  users: ["id"],
  sessions: ["token"],
  preferences: ["user_id"],
  lesson_progress: ["user_id", "lesson_id"],
  exercise_attempts: ["id"],
  quiz_attempts: ["id"],
  xp_events: ["id"],
  achievements: ["user_id", "achievement_id"],
  project_progress: ["user_id", "project_id"],
  quests: ["id"],
  interviews: ["id"],
  career_reports: ["id"],
  review_schedule: ["user_id", "lesson_id"],
  tutor_messages: ["id"],
  snippets: ["id"],
  boss_attempts: ["id"],
  activity_days: ["user_id", "day"],
  api_keys: ["user_id"],
  password_resets: ["token_hash"],
  rate_limits: ["id"],
  mistake_reviews: ["id"],
  project_workspaces: ["user_id", "project_id"],
  review_attempts: ["id"],
  email_verifications: ["token_hash"],
};

const TABLES = new Set(Object.keys(PRIMARY_KEYS));
const IDENT = /^[a-z_][a-z0-9_]*$/;

function tableName(table: string): string {
  if (!TABLES.has(table)) throw new Error(`Unknown table: ${table}`);
  return table;
}

function colName(col: string): string {
  if (!IDENT.test(col)) throw new Error(`Invalid column name: ${col}`);
  return col;
}

function normalize(value: unknown): SqlValue {
  if (value === undefined || value === null) return null;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  return String(value);
}

function cleanRow(row: NewRow): Record<string, SqlValue> {
  const out: Record<string, SqlValue> = {};
  for (const [key, value] of Object.entries(row)) {
    if (value === undefined) continue;
    colName(key);
    out[key] = normalize(value);
  }
  return out;
}

function normalizeWhere(where: Cond[] | undefined): Cond[] {
  return (where ?? []).map((c) => ({
    col: colName(c.col),
    op: c.op,
    value: Array.isArray(c.value) ? c.value.map(normalize) : normalize(c.value),
  }));
}

// ------------------------------------------------------------------ SQLite (local)

const SQLITE_SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  portfolio_slug TEXT NOT NULL DEFAULT '',
  portfolio_public INTEGER NOT NULL DEFAULT 0,
  placement_level INTEGER NOT NULL DEFAULT 0,
  onboarding_done INTEGER NOT NULL DEFAULT 0,
  email_verified INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS preferences (
  user_id TEXT PRIMARY KEY,
  daily_goal_minutes INTEGER NOT NULL DEFAULT 20,
  pace TEXT NOT NULL DEFAULT 'steady',
  reminders INTEGER NOT NULL DEFAULT 1,
  explanation_style TEXT NOT NULL DEFAULT 'simple',
  difficulty TEXT NOT NULL DEFAULT 'adaptive',
  session_minutes INTEGER NOT NULL DEFAULT 25,
  theme TEXT NOT NULL DEFAULT 'dark',
  read_aloud_voice TEXT NOT NULL DEFAULT '',
  read_aloud_rate REAL NOT NULL DEFAULT 1,
  streak_freezes INTEGER NOT NULL DEFAULT 1,
  streak_freeze_day TEXT NOT NULL DEFAULT '',
  streak_frozen_days TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS lesson_progress (
  user_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  steps_json TEXT NOT NULL DEFAULT '{}',
  mastery INTEGER NOT NULL DEFAULT 0,
  best_quiz INTEGER NOT NULL DEFAULT 0,
  attempts INTEGER NOT NULL DEFAULT 0,
  time_spent INTEGER NOT NULL DEFAULT 0,
  completed INTEGER NOT NULL DEFAULT 0,
  completed_at INTEGER,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, lesson_id)
);
CREATE TABLE IF NOT EXISTS exercise_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  exercise_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  passed INTEGER NOT NULL,
  code TEXT NOT NULL DEFAULT '',
  hints_used INTEGER NOT NULL DEFAULT 0,
  solution_viewed INTEGER NOT NULL DEFAULT 0,
  duration INTEGER NOT NULL DEFAULT 0,
  passed_tests INTEGER NOT NULL DEFAULT 0,
  total_tests INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  score INTEGER NOT NULL,
  total INTEGER NOT NULL,
  answers_json TEXT NOT NULL DEFAULT '[]',
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS xp_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  amount INTEGER NOT NULL,
  reason TEXT NOT NULL,
  source TEXT NOT NULL,
  day TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_xp_unique ON xp_events(user_id, source);
CREATE TABLE IF NOT EXISTS achievements (
  user_id TEXT NOT NULL,
  achievement_id TEXT NOT NULL,
  unlocked_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, achievement_id)
);
CREATE TABLE IF NOT EXISTS project_progress (
  user_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  milestones_json TEXT NOT NULL DEFAULT '[]',
  requirements_json TEXT NOT NULL DEFAULT '[]',
  evaluation_json TEXT NOT NULL DEFAULT '[]',
  repo_url TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'not_started',
  started_at INTEGER,
  completed_at INTEGER,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, project_id)
);
CREATE TABLE IF NOT EXISTS quests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  target INTEGER NOT NULL,
  xp INTEGER NOT NULL,
  meta_json TEXT NOT NULL DEFAULT '{}',
  expires_at INTEGER NOT NULL,
  claimed_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS interviews (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL,
  mode TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'in_progress',
  questions_json TEXT NOT NULL DEFAULT '[]',
  answers_json TEXT NOT NULL DEFAULT '[]',
  score INTEGER NOT NULL DEFAULT 0,
  feedback_json TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL,
  completed_at INTEGER
);
CREATE TABLE IF NOT EXISTS career_reports (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  report_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS review_schedule (
  user_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  ease REAL NOT NULL DEFAULT 2.3,
  interval_days INTEGER NOT NULL DEFAULT 1,
  due_at INTEGER NOT NULL,
  reps INTEGER NOT NULL DEFAULT 0,
  lapses INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, lesson_id)
);
CREATE TABLE IF NOT EXISTS tutor_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  lesson_id TEXT,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  style TEXT,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS snippets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  code TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS boss_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  boss_id TEXT NOT NULL,
  score INTEGER NOT NULL,
  passed INTEGER NOT NULL,
  detail_json TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS activity_days (
  user_id TEXT NOT NULL,
  day TEXT NOT NULL,
  seconds INTEGER NOT NULL DEFAULT 0,
  xp INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);
CREATE TABLE IF NOT EXISTS api_keys (
  user_id TEXT PRIMARY KEY,
  api_key TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'openai',
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS password_resets (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  used_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS rate_limits (
  id TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS mistake_reviews (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  item_id TEXT NOT NULL,
  prompt TEXT NOT NULL DEFAULT '',
  due_at INTEGER NOT NULL,
  reps INTEGER NOT NULL DEFAULT 0,
  resolved INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS project_workspaces (
  user_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  files_json TEXT NOT NULL DEFAULT '{}',
  last_check_json TEXT NOT NULL DEFAULT '{}',
  checks_passed INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, project_id)
);
CREATE TABLE IF NOT EXISTS email_verifications (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  used_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS review_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  score INTEGER NOT NULL,
  total INTEGER NOT NULL,
  detail_json TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL
);
`;

declare global {
  // eslint-disable-next-line no-var
  var __pyforgeDbPromise: Promise<DatabaseSync> | undefined;
}

async function getSqlite(): Promise<DatabaseSync> {
  if (!globalThis.__pyforgeDbPromise) {
    globalThis.__pyforgeDbPromise = (async () => {
      const { DatabaseSync: SqliteDatabase } = await import("node:sqlite");
      const dir = process.env.DATA_DIR || path.join(process.cwd(), "data");
      fs.mkdirSync(dir, { recursive: true });
      const db = new SqliteDatabase(path.join(dir, "pyforge.db"));
      db.exec("PRAGMA journal_mode = WAL;");
      db.exec("PRAGMA foreign_keys = ON;");
      db.exec(SQLITE_SCHEMA);
      // Older databases were created before the read-aloud columns existed.
      const prefCols = (db.prepare("PRAGMA table_info(preferences)").all() as { name: string }[]).map((c) => c.name);
      if (!prefCols.includes("read_aloud_voice")) db.exec("ALTER TABLE preferences ADD COLUMN read_aloud_voice TEXT NOT NULL DEFAULT ''");
      if (!prefCols.includes("read_aloud_rate")) db.exec("ALTER TABLE preferences ADD COLUMN read_aloud_rate REAL NOT NULL DEFAULT 1");
      // Keys saved before provider support: detect Google keys (AIza / AQ.) once.
      const keyCols = (db.prepare("PRAGMA table_info(api_keys)").all() as { name: string }[]).map((c) => c.name);
      if (!keyCols.includes("provider")) {
        db.exec("ALTER TABLE api_keys ADD COLUMN provider TEXT NOT NULL DEFAULT 'openai'");
        db.exec("UPDATE api_keys SET provider = 'google' WHERE api_key LIKE 'AIza%' OR api_key LIKE 'AQ.%'");
      }
      const userCols = (db.prepare("PRAGMA table_info(users)").all() as { name: string }[]).map((c) => c.name);
      if (!userCols.includes("portfolio_slug")) db.exec("ALTER TABLE users ADD COLUMN portfolio_slug TEXT NOT NULL DEFAULT ''");
      if (!userCols.includes("portfolio_public")) db.exec("ALTER TABLE users ADD COLUMN portfolio_public INTEGER NOT NULL DEFAULT 0");
      if (!userCols.includes("placement_level")) db.exec("ALTER TABLE users ADD COLUMN placement_level INTEGER NOT NULL DEFAULT 0");
      if (!userCols.includes("onboarding_done")) db.exec("ALTER TABLE users ADD COLUMN onboarding_done INTEGER NOT NULL DEFAULT 0");
      if (!userCols.includes("email_verified")) db.exec("ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 1");
      if (!prefCols.includes("streak_freezes")) db.exec("ALTER TABLE preferences ADD COLUMN streak_freezes INTEGER NOT NULL DEFAULT 1");
      if (!prefCols.includes("streak_freeze_day")) db.exec("ALTER TABLE preferences ADD COLUMN streak_freeze_day TEXT NOT NULL DEFAULT ''");
      if (!prefCols.includes("streak_frozen_days")) db.exec("ALTER TABLE preferences ADD COLUMN streak_frozen_days TEXT NOT NULL DEFAULT ''");
      return db;
    })();
  }
  return globalThis.__pyforgeDbPromise;
}

function sqliteWhere(where: Cond[]): { sql: string; params: SqlValue[] } {
  if (where.length === 0) return { sql: "", params: [] };
  const parts: string[] = [];
  const params: SqlValue[] = [];
  for (const c of where) {
    if (c.op === "in") {
      const list = (Array.isArray(c.value) ? c.value : [c.value]) as SqlValue[];
      if (list.length === 0) {
        parts.push("0 = 1");
        continue;
      }
      parts.push(`${c.col} IN (${list.map(() => "?").join(", ")})`);
      params.push(...list);
      continue;
    }
    if (c.value === null) {
      if (c.op === "eq") parts.push(`${c.col} IS NULL`);
      else if (c.op === "neq") parts.push(`${c.col} IS NOT NULL`);
      else {
        parts.push("0 = 1");
      }
      continue;
    }
    const opSql =
      c.op === "eq" ? "=" : c.op === "neq" ? "!=" : c.op === "lt" ? "<" : c.op === "lte" ? "<=" : c.op === "gt" ? ">" : ">=";
    parts.push(`${c.col} ${opSql} ?`);
    params.push(c.value as SqlValue);
  }
  return { sql: ` WHERE ${parts.join(" AND ")}`, params };
}

function sqliteSelectSql(table: string, where: Cond[], opts: AllOptions | undefined): { sql: string; params: SqlValue[] } {
  const cols = opts?.columns?.length ? opts.columns.map(colName).join(", ") : "*";
  const w = sqliteWhere(where);
  let sql = `SELECT ${cols} FROM ${table}${w.sql}`;
  const params = [...w.params];
  if (opts?.order?.length) {
    sql += ` ORDER BY ${opts.order.map((o) => `${colName(o.col)} ${o.asc === false ? "DESC" : "ASC"}`).join(", ")}`;
  }
  if (opts?.limit != null) {
    sql += " LIMIT ?";
    params.push(opts.limit);
  }
  return { sql, params };
}

// ------------------------------------------------------------------ Supabase (hosted)

/* eslint-disable @typescript-eslint/no-explicit-any */
let supabaseClient: { key: string; client: any } | null = null;

function useSupabase(): boolean {
  return Boolean((process.env.SUPABASE_URL || "").trim());
}

function getSupabase(): any {
  const url = (process.env.SUPABASE_URL || "").trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !key) {
    throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must both be set.");
  }
  const cacheKey = `${url}\n${key}`;
  if (!supabaseClient || supabaseClient.key !== cacheKey) {
    supabaseClient = {
      key: cacheKey,
      client: createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      }),
    };
  }
  return supabaseClient.client;
}

function applySupabaseWhere(query: any, where: Cond[]): any {
  let q = query;
  for (const c of where) {
    if (c.op === "in") {
      const list = (Array.isArray(c.value) ? c.value : [c.value]) as SqlValue[];
      q = q.in(c.col, list);
    } else if (c.value === null) {
      if (c.op === "eq") q = q.is(c.col, null);
      else if (c.op === "neq") q = q.not(c.col, "is", null);
      else q = q.eq(c.col, c.value);
    } else if (c.op === "eq") q = q.eq(c.col, c.value);
    else if (c.op === "neq") q = q.neq(c.col, c.value);
    else if (c.op === "lt") q = q.lt(c.col, c.value);
    else if (c.op === "lte") q = q.lte(c.col, c.value);
    else if (c.op === "gt") q = q.gt(c.col, c.value);
    else if (c.op === "gte") q = q.gte(c.col, c.value);
  }
  return q;
}

function supabaseError(action: string, table: string, error: unknown): Error {
  const message = error && typeof error === "object" && "message" in error ? String((error as { message: unknown }).message) : String(error);
  return new Error(`Supabase ${action} on ${table} failed: ${message}`);
}
/* eslint-enable @typescript-eslint/no-explicit-any */

// ------------------------------------------------------------------ Public helpers

export async function dbAll<T = Row>(table: string, where: Cond[] = [], opts?: AllOptions): Promise<T[]> {
  const t = tableName(table);
  const w = normalizeWhere(where);
  if (!useSupabase()) {
    const db = await getSqlite();
    const { sql, params } = sqliteSelectSql(t, w, opts);
    return db.prepare(sql).all(...params) as T[];
  }
  const sb = getSupabase();
  const cols = opts?.columns?.length ? opts.columns.map(colName).join(", ") : "*";
  if (opts?.limit != null) {
    let q = applySupabaseWhere(sb.from(t).select(cols), w);
    for (const o of opts.order ?? []) q = q.order(o.col, { ascending: o.asc !== false });
    q = q.limit(opts.limit);
    const { data, error } = await q;
    if (error) throw supabaseError("select", t, error);
    return (data ?? []) as T[];
  }
  const order = [...(opts?.order ?? [])];
  for (const pk of PRIMARY_KEYS[t]) {
    if (!order.some((o) => o.col === pk)) order.push({ col: pk, asc: true });
  }
  const pageSize = 1000;
  const rows: T[] = [];
  for (let from = 0; ; from += pageSize) {
    let q = applySupabaseWhere(sb.from(t).select(cols), w);
    for (const o of order) q = q.order(o.col, { ascending: o.asc !== false });
    q = q.range(from, from + pageSize - 1);
    const { data, error } = await q;
    if (error) throw supabaseError("select", t, error);
    const batch = (data ?? []) as T[];
    rows.push(...batch);
    if (batch.length < pageSize) break;
  }
  return rows;
}

export async function dbGet<T = Row>(table: string, where: Cond[] = [], opts?: Omit<AllOptions, "limit">): Promise<T | undefined> {
  const rows = await dbAll<T>(table, where, { ...opts, limit: 1 });
  return rows[0];
}

export async function dbCount(table: string, where: Cond[] = []): Promise<number> {
  const t = tableName(table);
  const w = normalizeWhere(where);
  if (!useSupabase()) {
    const db = await getSqlite();
    const { sql, params } = sqliteWhere(w);
    const row = db.prepare(`SELECT COUNT(*) AS c FROM ${t}${sql}`).get(...params) as { c?: number | bigint } | undefined;
    return Number(row?.c ?? 0);
  }
  const sb = getSupabase();
  const q = applySupabaseWhere(sb.from(t).select("*", { count: "exact", head: true }), w);
  const { count, error } = await q;
  if (error) throw supabaseError("count", t, error);
  return Number(count ?? 0);
}

export async function dbInsert(table: string, row: NewRow): Promise<void> {
  const t = tableName(table);
  const data = cleanRow(row);
  if (!useSupabase()) {
    const db = await getSqlite();
    const keys = Object.keys(data);
    const sql = `INSERT INTO ${t} (${keys.join(", ")}) VALUES (${keys.map(() => "?").join(", ")})`;
    db.prepare(sql).run(...keys.map((k) => data[k]));
    return;
  }
  const { error } = await getSupabase().from(t).insert(data);
  if (error) throw supabaseError("insert", t, error);
}

export async function dbInsertIgnore(table: string, row: NewRow, conflictCols: string[]): Promise<boolean> {
  const t = tableName(table);
  const data = cleanRow(row);
  const conflict = conflictCols.map(colName).join(", ");
  if (!useSupabase()) {
    const db = await getSqlite();
    const keys = Object.keys(data);
    const sql = `INSERT OR IGNORE INTO ${t} (${keys.join(", ")}) VALUES (${keys.map(() => "?").join(", ")})`;
    const info = db.prepare(sql).run(...keys.map((k) => data[k]));
    return Number(info.changes ?? 0) > 0;
  }
  const { data: rows, error } = await getSupabase()
    .from(t)
    .upsert(data, { onConflict: conflict, ignoreDuplicates: true })
    .select(conflictCols[0]);
  if (error) throw supabaseError("insert", t, error);
  return Array.isArray(rows) && rows.length > 0;
}

export async function dbInsertIgnoreMany(table: string, rows: NewRow[], conflictCols: string[]): Promise<void> {
  const t = tableName(table);
  if (rows.length === 0) return;
  const data = rows.map(cleanRow);
  const conflict = conflictCols.map(colName).join(", ");
  if (!useSupabase()) {
    const db = await getSqlite();
    const keys = Object.keys(data[0]);
    const sql = `INSERT OR IGNORE INTO ${t} (${keys.join(", ")}) VALUES (${keys.map(() => "?").join(", ")})`;
    const stmt = db.prepare(sql);
    for (const r of data) stmt.run(...keys.map((k) => r[k] ?? null));
    return;
  }
  const { error } = await getSupabase().from(t).upsert(data, { onConflict: conflict, ignoreDuplicates: true });
  if (error) throw supabaseError("insert", t, error);
}

export async function dbUpsert(table: string, row: NewRow, conflictCols: string[]): Promise<void> {
  const t = tableName(table);
  const data = cleanRow(row);
  const conflict = conflictCols.map(colName).join(", ");
  if (!useSupabase()) {
    const db = await getSqlite();
    const keys = Object.keys(data);
    const updates = keys.filter((k) => !conflictCols.includes(k));
    const sql =
      `INSERT INTO ${t} (${keys.join(", ")}) VALUES (${keys.map(() => "?").join(", ")}) ` +
      `ON CONFLICT(${conflict}) DO UPDATE SET ${updates.map((k) => `${k} = excluded.${k}`).join(", ")}`;
    db.prepare(sql).run(...keys.map((k) => data[k]));
    return;
  }
  const { error } = await getSupabase().from(t).upsert(data, { onConflict: conflict });
  if (error) throw supabaseError("upsert", t, error);
}

export async function dbUpdate(table: string, where: Cond[], patch: NewRow): Promise<number> {
  const t = tableName(table);
  const w = normalizeWhere(where);
  const data = cleanRow(patch);
  const keys = Object.keys(data);
  if (keys.length === 0) return 0;
  if (!useSupabase()) {
    const db = await getSqlite();
    const wq = sqliteWhere(w);
    const sql = `UPDATE ${t} SET ${keys.map((k) => `${k} = ?`).join(", ")}${wq.sql}`;
    const info = db.prepare(sql).run(...keys.map((k) => data[k]), ...wq.params);
    return Number(info.changes ?? 0);
  }
  let q = applySupabaseWhere(getSupabase().from(t).update(data), w);
  q = q.select(PRIMARY_KEYS[t][0]);
  const { data: rows, error } = await q;
  if (error) throw supabaseError("update", t, error);
  return Array.isArray(rows) ? rows.length : 0;
}

export async function dbRemove(table: string, where: Cond[]): Promise<void> {
  const t = tableName(table);
  const w = normalizeWhere(where);
  if (!useSupabase()) {
    const db = await getSqlite();
    const wq = sqliteWhere(w);
    db.prepare(`DELETE FROM ${t}${wq.sql}`).run(...wq.params);
    return;
  }
  const q = applySupabaseWhere(getSupabase().from(t).delete(), w);
  const { error } = await q;
  if (error) throw supabaseError("delete", t, error);
}

// ------------------------------------------------------------------ Small helpers

export function nowMs(): number {
  return Date.now();
}

/** Day key in local time (YYYY-MM-DD). */
export function dayKey(ms: number = Date.now(), offsetDays = 0): string {
  const d = new Date(ms + offsetDays * 86400000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Monday-based week key. */
export function weekKey(ms: number = Date.now()): string {
  const d = new Date(ms);
  const dow = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - dow);
  return dayKey(d.getTime());
}

export function parseJson<T>(text: string | null | undefined, fallback: T): T {
  if (!text) return fallback;
  try {
    return JSON.parse(text) as T;
  } catch {
    return fallback;
  }
}
