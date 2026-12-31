import { randomUUID } from "node:crypto";
import { getDb, nowMs, parseJson } from "./db";
import { BOSS_MAP, LESSON_MAP, PROJECT_MAP, SIDE_MAP } from "./curriculum";
import { applyXp } from "./xp";
import { evaluateAchievements } from "./achievements";
import { computeCareer } from "./career";

type Row = Record<string, unknown>;

export type ActionResult = {
  ok: boolean;
  error?: string;
  xp: number;
  newAchievements: string[];
  message?: string;
  completed?: boolean;
};

function fail(error: string): ActionResult {
  return { ok: false, error, xp: 0, newAchievements: [] };
}

function completedLessons(userId: string): Set<string> {
  const rows = getDb().prepare("SELECT lesson_id FROM lesson_progress WHERE user_id = ? AND completed = 1").all(userId) as Row[];
  return new Set(rows.map((r) => String(r.lesson_id)));
}

// ---------------------------------------------------------------- Projects

export function projectAction(userId: string, projectId: string, body: Record<string, unknown>): ActionResult {
  const project = PROJECT_MAP[projectId];
  if (!project) return fail("Project not found.");
  const done = completedLessons(userId);
  const missing = project.requires.filter((r) => !done.has(r));
  if (missing.length > 0) {
    return fail(`Finish these lessons first: ${missing.map((m) => LESSON_MAP[m]?.title ?? m).join(", ")}.`);
  }
  const db = getDb();
  const now = nowMs();
  const row = (db.prepare("SELECT * FROM project_progress WHERE user_id = ? AND project_id = ?").get(userId, projectId) as Row | undefined) ?? {};
  const milestones = parseJson<string[]>(String(row.milestones_json ?? "[]"), []);
  const requirements = parseJson<number[]>(String(row.requirements_json ?? "[]"), []);
  const evaluation = parseJson<string[]>(String(row.evaluation_json ?? "[]"), []);
  let repoUrl = String(row.repo_url ?? "");
  let notes = String(row.notes ?? "");
  let status = String(row.status ?? "not_started");
  const wasCompleted = status === "completed";
  let xp = 0;
  let message: string | undefined;
  let completed = false;
  const action = String(body.action ?? "");

  if (action === "toggle_milestone") {
    const id = String(body.milestoneId ?? "");
    if (!project.milestones.some((m) => m.id === id)) return fail("Unknown milestone.");
    const idx = milestones.indexOf(id);
    if (idx >= 0) milestones.splice(idx, 1);
    else {
      milestones.push(id);
      const got = applyXp(userId, 8, `Milestone: ${project.title}`, `project:${projectId}:ms:${id}`);
      if (got > 0) message = `Milestone reached: +${got} XP.`;
      xp += got;
    }
    if (status === "not_started") status = "in_progress";
  } else if (action === "toggle_requirement") {
    const index = Math.floor(Number(body.index));
    if (!Number.isFinite(index) || index < 0 || index >= project.requirements.length) return fail("Unknown requirement.");
    const idx = requirements.indexOf(index);
    if (idx >= 0) requirements.splice(idx, 1);
    else requirements.push(index);
    if (status === "not_started") status = "in_progress";
  } else if (action === "set_repo") {
    repoUrl = String(body.repoUrl ?? "").trim().slice(0, 500);
    if (repoUrl && !/^https?:\/\//i.test(repoUrl)) return fail("Repository link must start with http:// or https://.");
    if (repoUrl && !repoUrl.includes("github.com") && !repoUrl.includes("gitlab.com") && !repoUrl.includes("codeberg.org")) {
      return fail("Use a link to a repository on GitHub, GitLab or Codeberg.");
    }
    if (repoUrl && status === "not_started") status = "in_progress";
    message = repoUrl ? "Repository link saved." : "Repository link cleared.";
  } else if (action === "set_notes") {
    notes = String(body.notes ?? "").slice(0, 4000);
    message = "Notes saved.";
  } else if (action === "evaluate") {
    const selected = Array.isArray(body.criteria) ? body.criteria.map(String) : [];
    const valid = new Set(project.evaluation.map((c) => c.id));
    evaluation.length = 0;
    for (const c of selected) if (valid.has(c) && !evaluation.includes(c)) evaluation.push(c);
    if (status === "not_started") status = "in_progress";
    const missingMs = project.milestones.filter((m) => !milestones.includes(m.id));
    const missingReq = project.requirements.map((_, i) => i).filter((i) => !requirements.includes(i));
    const needed = Math.ceil(project.evaluation.length * 0.75);
    if (missingMs.length > 0) {
      message = `Not ready to complete: ${missingMs.length} milestone(s) still open.`;
    } else if (missingReq.length > 0) {
      message = `Not ready to complete: ${missingReq.length} requirement(s) not verified yet.`;
    } else if (notes.trim().length < 20) {
      message = "Write at least a short reflection in the notes (what you built, what was hard, what you would improve) before completing.";
    } else if (evaluation.length < needed) {
      message = `Verify at least ${needed} of ${project.evaluation.length} evaluation criteria before completing.`;
    } else {
      if (!wasCompleted) {
        status = "completed";
        completed = true;
        const got = applyXp(userId, project.xp, `Project complete: ${project.title}`, `project:${projectId}:complete`);
        xp += got;
        message = `Project complete! +${got} XP. Add a repository link if you published it — employers look for evidence.`;
      } else {
        message = "Evaluation updated.";
      }
    }
  } else {
    return fail("Unknown action.");
  }

  db.prepare(
    `INSERT INTO project_progress (user_id, project_id, milestones_json, requirements_json, evaluation_json, repo_url, notes, status, started_at, completed_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id, project_id) DO UPDATE SET
       milestones_json = excluded.milestones_json, requirements_json = excluded.requirements_json,
       evaluation_json = excluded.evaluation_json, repo_url = excluded.repo_url, notes = excluded.notes,
       status = excluded.status, started_at = COALESCE(project_progress.started_at, excluded.started_at),
       completed_at = COALESCE(project_progress.completed_at, excluded.completed_at), updated_at = excluded.updated_at`
  ).run(
    userId,
    projectId,
    JSON.stringify(milestones),
    JSON.stringify(requirements),
    JSON.stringify(evaluation),
    repoUrl,
    notes,
    status,
    status === "not_started" ? null : now,
    completed ? now : null,
    now
  );
  const newAchievements = evaluateAchievements(userId);
  return { ok: true, xp, newAchievements, message, completed };
}

// ---------------------------------------------------------------- Bosses

export function submitBoss(userId: string, bossId: string, body: Record<string, unknown>): ActionResult & { passed?: boolean; score?: number } {
  const boss = BOSS_MAP[bossId];
  if (!boss) return fail("Boss not found.");
  const done = completedLessons(userId);
  const missing = boss.requires.filter((r) => !done.has(r));
  if (missing.length > 0) {
    return fail(`Complete all lessons in this level first: ${missing.map((m) => LESSON_MAP[m]?.title ?? m).join(", ")}.`);
  }
  const total = Math.max(1, Math.floor(Number(body.quizTotal) || 1));
  const score = Math.max(0, Math.min(total, Math.floor(Number(body.quizScore) || 0)));
  const pct = Math.round((score / total) * 100);
  const challengePassed = Boolean(body.challengePassed);
  const passed = challengePassed && pct >= boss.passPercent;
  const db = getDb();
  db.prepare("INSERT INTO boss_attempts (user_id, boss_id, score, passed, detail_json, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(
    userId,
    bossId,
    pct,
    passed ? 1 : 0,
    JSON.stringify({ quizScore: score, quizTotal: total, quizPct: pct, challengePassed, answers: body.answers ?? [] }).slice(0, 20000),
    nowMs()
  );
  let xp = 0;
  if (passed) {
    xp = applyXp(userId, boss.xp, `Boss defeated: ${boss.title}`, `boss:${bossId}:pass`);
  }
  const newAchievements = evaluateAchievements(userId);
  return {
    ok: true,
    passed,
    score: pct,
    xp,
    newAchievements,
    message: passed
      ? xp > 0
        ? `Boss defeated! +${xp} XP.`
        : "Boss defeated again — skills reinforced."
      : !challengePassed && pct >= boss.passPercent
        ? "Quiz passed, but the coding challenge is not solved yet. Fix the challenge and try again."
        : `Quiz ${pct}% (need ${boss.passPercent}%)${challengePassed ? "" : " and the coding challenge"}. Review the lesson notes and retry — every attempt teaches you something.`,
  };
}

// ---------------------------------------------------------------- Side quests

export function recordSideResult(userId: string, sideId: string, body: Record<string, unknown>): ActionResult & { passed?: boolean } {
  const side = SIDE_MAP[sideId];
  if (!side) return fail("Side quest not found.");
  const passed = Boolean(body.passed);
  const hints = Math.max(0, Math.floor(Number(body.hintsUsed) || 0));
  const sol = Boolean(body.solutionViewed);
  getDb()
    .prepare(
      "INSERT INTO exercise_attempts (user_id, exercise_id, lesson_id, kind, passed, code, hints_used, solution_viewed, duration, passed_tests, total_tests, created_at) VALUES (?, ?, 'side', 'side', ?, ?, ?, ?, ?, ?, ?, ?)"
    )
    .run(
      userId,
      sideId,
      passed ? 1 : 0,
      String(body.code ?? "").slice(0, 20000),
      hints,
      sol ? 1 : 0,
      Math.max(0, Math.min(900, Math.floor(Number(body.durationSec) || 0))),
      Math.max(0, Math.floor(Number(body.passedTests) || 0)),
      Math.max(0, Math.floor(Number(body.totalTests) || 0)),
      nowMs()
    );
  const newAchievements = evaluateAchievements(userId);
  return {
    ok: true,
    passed,
    xp: 0,
    newAchievements,
    message: passed
      ? `Side quest solved! Claim +${side.xp} XP on the Quests page.`
      : "Not solved yet. Read the failing check, adjust one thing, and try again.",
  };
}

// ---------------------------------------------------------------- Career report

export function saveCareerReport(userId: string): { ok: boolean; report: ReturnType<typeof computeCareer>; createdAt: number } {
  const career = computeCareer(userId);
  const now = nowMs();
  getDb()
    .prepare("INSERT INTO career_reports (id, user_id, report_json, created_at) VALUES (?, ?, ?, ?)")
    .run(randomUUID(), userId, JSON.stringify(career), now);
  evaluateAchievements(userId);
  return { ok: true, report: career, createdAt: now };
}
