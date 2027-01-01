import { randomUUID } from "node:crypto";
import { dbAll, dbGet, dbInsert, dbUpsert, eq, nowMs, parseJson } from "./db";
import { BOSS_MAP, LESSON_MAP, PROJECT_MAP, SIDE_MAP, lessonsOfLevel } from "./curriculum";
import { applyXp } from "./xp";
import { evaluateAchievements } from "./achievements";
import { computeCareer } from "./career";
import { gradePython, publicTestResults } from "./grade-python";
import { gradeQuiz } from "./grade-quiz";

type Row = Record<string, unknown>;

export type ActionResult = {
  ok: boolean;
  error?: string;
  xp: number;
  newAchievements: string[];
  message?: string;
  completed?: boolean;
  grade?: Record<string, unknown>;
};

function fail(error: string): ActionResult {
  return { ok: false, error, xp: 0, newAchievements: [] };
}

async function completedLessons(userId: string): Promise<Set<string>> {
  const rows = await dbAll<Row>("lesson_progress", [eq("user_id", userId), eq("completed", 1)], { columns: ["lesson_id"] });
  return new Set(rows.map((r) => String(r.lesson_id)));
}

// ---------------------------------------------------------------- Projects

export async function projectAction(userId: string, projectId: string, body: Record<string, unknown>): Promise<ActionResult> {
  const project = PROJECT_MAP[projectId];
  if (!project) return fail("Project not found.");
  const done = await completedLessons(userId);
  const missing = project.requires.filter((r) => !done.has(r));
  if (missing.length > 0) {
    return fail(`Finish these lessons first: ${missing.map((m) => LESSON_MAP[m]?.title ?? m).join(", ")}.`);
  }
  const now = nowMs();
  const row = (await dbGet<Row>("project_progress", [eq("user_id", userId), eq("project_id", projectId)])) ?? {};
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
      const got = await applyXp(userId, 8, `Milestone: ${project.title}`, `project:${projectId}:ms:${id}`);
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
        const got = await applyXp(userId, project.xp, `Project complete: ${project.title}`, `project:${projectId}:complete`);
        xp += got;
        message = `Project complete! +${got} XP. Add a repository link if you published it — employers look for evidence.`;
      } else {
        message = "Evaluation updated.";
      }
    }
  } else {
    return fail("Unknown action.");
  }

  const startedAt = row.started_at != null ? Number(row.started_at) : status === "not_started" ? null : now;
  const completedAt = row.completed_at != null ? Number(row.completed_at) : completed ? now : null;
  await dbUpsert(
    "project_progress",
    {
      user_id: userId,
      project_id: projectId,
      milestones_json: JSON.stringify(milestones),
      requirements_json: JSON.stringify(requirements),
      evaluation_json: JSON.stringify(evaluation),
      repo_url: repoUrl,
      notes,
      status,
      started_at: startedAt,
      completed_at: completedAt,
      updated_at: now,
    },
    ["user_id", "project_id"]
  );
  const newAchievements = await evaluateAchievements(userId);
  return { ok: true, xp, newAchievements, message, completed };
}

// ---------------------------------------------------------------- Bosses

export async function submitBoss(
  userId: string,
  bossId: string,
  body: Record<string, unknown>
): Promise<ActionResult & { passed?: boolean; score?: number }> {
  const boss = BOSS_MAP[bossId];
  if (!boss) return fail("Boss not found.");
  const done = await completedLessons(userId);
  const missing = boss.requires.filter((r) => !done.has(r));
  if (missing.length > 0) {
    return fail(`Complete all lessons in this level first: ${missing.map((m) => LESSON_MAP[m]?.title ?? m).join(", ")}.`);
  }
  const pool = lessonsOfLevel(boss.level).flatMap((l) => l.quiz.map((q) => ({ ...q, id: `${l.id}:${q.id}` })));
  const n = Math.min(boss.quizCount, pool.length);
  const questions: typeof pool = [];
  const step = pool.length / Math.max(1, n);
  for (let i = 0; i < n; i++) {
    const q = pool[Math.floor(i * step)];
    if (q && !questions.includes(q)) questions.push(q);
  }
  const answerMap =
    body.answers && typeof body.answers === "object" && !Array.isArray(body.answers)
      ? (body.answers as Record<string, string>)
      : Array.isArray(body.answers)
        ? Object.fromEntries(questions.map((q, i) => [q.id, String((body.answers as unknown[])[i] ?? "")]))
        : {};
  const gradedQuiz = gradeQuiz(questions, answerMap);
  const total = Math.max(1, gradedQuiz.total);
  const score = gradedQuiz.score;
  const pct = Math.round((score / total) * 100);
  const gradedChallenge = await gradePython(String(body.code ?? ""), boss.challenge.tests);
  const challengePassed = Boolean(gradedChallenge.ok) && gradedChallenge.results.every((r) => r.passed);
  const passed = challengePassed && pct >= boss.passPercent;
  await dbInsert("boss_attempts", {
    user_id: userId,
    boss_id: bossId,
    score: pct,
    passed: passed ? 1 : 0,
    detail_json: JSON.stringify({
      quizScore: score,
      quizTotal: total,
      quizPct: pct,
      challengePassed,
      answers: answerMap,
      quizItems: gradedQuiz.items,
      challenge: publicTestResults(gradedChallenge.results),
    }).slice(0, 20000),
    created_at: nowMs(),
  });
  let xp = 0;
  if (passed) {
    xp = await applyXp(userId, boss.xp, `Boss defeated: ${boss.title}`, `boss:${bossId}:pass`);
  }
  const newAchievements = await evaluateAchievements(userId);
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
    grade: {
      quizItems: gradedQuiz.items,
      challenge: publicTestResults(gradedChallenge.results),
      challengePassed,
    },
  };
}

// ---------------------------------------------------------------- Side quests

export async function recordSideResult(userId: string, sideId: string, body: Record<string, unknown>): Promise<ActionResult & { passed?: boolean }> {
  const side = SIDE_MAP[sideId];
  if (!side) return fail("Side quest not found.");
  const graded = await gradePython(String(body.code ?? ""), side.challenge.tests);
  const passed = Boolean(graded.ok) && graded.results.length > 0 && graded.results.every((r) => r.passed);
  const hints = Math.max(0, Math.floor(Number(body.hintsUsed) || 0));
  const sol = Boolean(body.solutionViewed);
  await dbInsert("exercise_attempts", {
    user_id: userId,
    exercise_id: sideId,
    lesson_id: "side",
    kind: "side",
    passed: passed ? 1 : 0,
    code: String(body.code ?? "").slice(0, 20000),
    hints_used: hints,
    solution_viewed: sol ? 1 : 0,
    duration: Math.max(0, Math.min(900, Math.floor(Number(body.durationSec) || 0))),
    passed_tests: graded.results.filter((r) => r.passed).length,
    total_tests: graded.results.length || side.challenge.tests.length,
    created_at: nowMs(),
  });
  const newAchievements = await evaluateAchievements(userId);
  return {
    ok: true,
    passed,
    xp: 0,
    newAchievements,
    message: passed
      ? `Side quest solved! Claim +${side.xp} XP on the Quests page.`
      : "Not solved yet. Read the failing check, adjust one thing, and try again.",
    grade: { results: publicTestResults(graded.results), fatal: graded.fatal ?? null, error: graded.error },
  };
}

// ---------------------------------------------------------------- Career report

export async function saveCareerReport(userId: string): Promise<{ ok: boolean; report: Awaited<ReturnType<typeof computeCareer>>; createdAt: number }> {
  const career = await computeCareer(userId);
  const now = nowMs();
  await dbInsert("career_reports", { id: randomUUID(), user_id: userId, report_json: JSON.stringify(career), created_at: now });
  await evaluateAchievements(userId);
  return { ok: true, report: career, createdAt: now };
}
