import { dbAll, dbCount, eq } from "./db";
import type { CareerComponent, CareerView } from "./types";
import { ALL_LESSONS, BOSSES, PROJECTS, PROJECT_MAP, coreLessons, lessonsOfLevel } from "./curriculum";

type Row = Record<string, unknown>;

type CareerPreload = {
  lessonRows?: Row[];
  /** Passed attempts with kind "independent". */
  attemptRows?: Row[];
  quizRows?: Row[];
  projectRows?: Row[];
  /** Passed attempts with boss_id. */
  bossRows?: Row[];
  /** Completed interviews. */
  interviewRows?: Row[];
  hasReport?: boolean;
};

export async function computeCareer(userId: string, preload?: CareerPreload): Promise<CareerView> {
  const [progress, attemptRows, quizRows, projectRows, bossRows, interviewRows, hasReport] = await Promise.all([
    preload?.lessonRows ??
      dbAll<Row>("lesson_progress", [eq("user_id", userId)], { columns: ["lesson_id", "mastery", "best_quiz", "completed"] }),
    preload?.attemptRows ??
      dbAll<Row>("exercise_attempts", [eq("user_id", userId), eq("kind", "independent"), eq("passed", 1)], {
        columns: ["lesson_id", "hints_used", "solution_viewed"],
      }),
    preload?.quizRows ?? dbAll<Row>("quiz_attempts", [eq("user_id", userId)], { columns: ["lesson_id", "score", "total"] }),
    preload?.projectRows ?? dbAll<Row>("project_progress", [eq("user_id", userId)]),
    preload?.bossRows ?? dbAll<Row>("boss_attempts", [eq("user_id", userId), eq("passed", 1)], { columns: ["boss_id"] }),
    preload?.interviewRows ?? dbAll<Row>("interviews", [eq("user_id", userId), eq("status", "completed")], { columns: ["score"] }),
    preload?.hasReport ?? dbCount("career_reports", [eq("user_id", userId)]).then((count) => count > 0),
  ]);
  const progMap = new Map(progress.map((r) => [r.lesson_id as string, r]));
  const core = coreLessons();
  const completedCore = core.filter((l) => progMap.get(l.id)?.completed);
  const coreCoverage = completedCore.length / Math.max(1, core.length);
  const avgMastery = completedCore.length
    ? completedCore.reduce((s, l) => s + Number(progMap.get(l.id)?.mastery ?? 0), 0) / completedCore.length
    : 0;

  const cleanIds = new Set(
    attemptRows
      .filter((r) => r.lesson_id !== "side" && Number(r.solution_viewed) === 0 && Number(r.hints_used) <= 1)
      .map((r) => String(r.lesson_id))
  );
  const solvedIds = new Set(attemptRows.filter((r) => r.lesson_id !== "side").map((r) => String(r.lesson_id)));
  const cleanDistinct = cleanIds.size;
  const solvedDistinct = Math.max(cleanDistinct, solvedIds.size);

  const quizBest = new Map<string, number>();
  for (const row of quizRows) {
    const pct = Math.round((Number(row.score) / Math.max(1, Number(row.total))) * 100);
    quizBest.set(row.lesson_id as string, Math.max(quizBest.get(row.lesson_id as string) ?? 0, pct));
  }
  const quizzesPassed = [...quizBest.values()].filter((v) => v >= 70).length;
  const quizAttempted = quizBest.size;
  const completedProjects = projectRows.filter((p) => p.status === "completed");
  const levelProjects = completedProjects.filter((p) => PROJECT_MAP[p.project_id as string]?.kind === "level");
  const capstones = completedProjects.filter((p) => PROJECT_MAP[p.project_id as string]?.kind === "capstone");
  const repoProjects = completedProjects.filter((p) => String(p.repo_url ?? "").trim().length > 0);
  const documentedCaps = capstones.filter((p) => String(p.notes ?? "").trim().length >= 40);
  const evalRatio = (p: Row) => {
    const project = PROJECT_MAP[p.project_id as string];
    try {
      const selected = JSON.parse(String(p.evaluation_json ?? "[]")) as unknown[];
      return project ? Math.min(1, selected.length / Math.max(1, project.evaluation.length)) : 0;
    } catch {
      return 0;
    }
  };
  const capEvalAvg = capstones.length ? capstones.reduce((s, p) => s + evalRatio(p), 0) / capstones.length : 1;

  const bossesPassed = new Set(bossRows.map((r) => String(r.boss_id))).size;

  const interviewScores = interviewRows.map((r) => Number(r.score ?? 0)).sort((a, b) => b - a);
  const bestInterview = interviewScores[0] ?? 0;
  const topTwo = interviewScores.slice(0, 2);
  const topTwoAvg = topTwo.length ? topTwo.reduce((s, n) => s + n, 0) / topTwo.length : 0;

  // --- Components (total 100) ---
  const coverageScore = 25 * coreCoverage * (0.5 + 0.5 * (avgMastery / 100));
  const cleanRate = solvedDistinct ? cleanDistinct / solvedDistinct : 0;
  const independentScore = 15 * cleanRate * Math.min(1, cleanDistinct / 20);
  const projectScore = 8 * Math.min(1, levelProjects.length / 6) + 12 * Math.min(1, capstones.length / 4) * capEvalAvg;
  const assessmentScore =
    6 * (bossesPassed / Math.max(1, BOSSES.length)) + (quizAttempted ? 4 * (quizzesPassed / quizAttempted) : 0);
  const l6 = lessonsOfLevel(6);
  const l9 = lessonsOfLevel(9);
  const l6Done = l6.filter((l) => progMap.get(l.id)?.completed).length;
  const l9Done = l9.filter((l) => progMap.get(l.id)?.completed).length;
  const gitProjectDone = completedProjects.some((p) => p.project_id === "p-github-publish");
  const qualityProjectDone = completedProjects.some((p) => p.project_id === "p-quality-uplift");
  const professionalScore =
    (gitProjectDone ? 3 : 0) +
    (qualityProjectDone ? 3 : 0) +
    2 * (l6Done / Math.max(1, l6.length)) +
    2 * (l9Done / Math.max(1, l9.length));
  const interviewScore = interviewScores.length
    ? 15 * (topTwoAvg / 100) * (interviewScores.length >= 2 ? 1 : 0.8)
    : 0;
  const portfolioScore =
    3 * Math.min(1, repoProjects.length / 3) + 2 * Math.min(1, documentedCaps.length / 2);

  const components: CareerComponent[] = [
    {
      key: "core",
      label: "Core Python mastery",
      score: round1(coverageScore),
      max: 25,
      detail: `${completedCore.length}/${core.length} core lessons complete, average mastery ${Math.round(avgMastery)}%`,
    },
    {
      key: "independent",
      label: "Independent problem solving",
      score: round1(independentScore),
      max: 15,
      detail: `${cleanDistinct} independent challenges solved without solutions (target 20), clean rate ${Math.round(cleanRate * 100)}%`,
    },
    {
      key: "projects",
      label: "Projects and capstones",
      score: round1(projectScore),
      max: 20,
      detail: `${levelProjects.length} level projects and ${capstones.length} capstone projects completed`,
    },
    {
      key: "assessments",
      label: "Assessments",
      score: round1(assessmentScore),
      max: 10,
      detail: `${bossesPassed}/${BOSSES.length} boss assessments passed, ${quizzesPassed} quizzes passed`,
    },
    {
      key: "professional",
      label: "Professional practices",
      score: round1(professionalScore),
      max: 10,
      detail: `Git publish project: ${gitProjectDone ? "done" : "not yet"}; quality project: ${qualityProjectDone ? "done" : "not yet"}; Level 6 lessons ${l6Done}/${l6.length}, Level 9 lessons ${l9Done}/${l9.length}`,
    },
    {
      key: "interview",
      label: "Interview readiness",
      score: round1(interviewScore),
      max: 15,
      detail: interviewScores.length
        ? `${interviewScores.length} mock interview(s) completed, best score ${bestInterview}`
        : "No mock interviews completed yet",
    },
    {
      key: "portfolio",
      label: "Portfolio evidence",
      score: round1(portfolioScore),
      max: 5,
      detail: `${repoProjects.length} completed project(s) with a GitHub link, ${documentedCaps.length} documented capstone(s)`,
    },
  ];

  const readiness = Math.round(components.reduce((s, c) => s + c.score, 0));

  let tier: string;
  let summary: string;
  const strongEvidence =
    readiness >= 80 &&
    capstones.length >= 3 &&
    bossesPassed >= 6 &&
    interviewScores.length >= 2 &&
    cleanDistinct >= 20;

  if (strongEvidence) {
    tier = "Interview-ready with strong evidence";
    summary =
      "Your evidence is strong across core skills, projects, and interviews. Apply for entry-level roles while continuing to close the remaining gaps below.";
  } else if (readiness >= 60) {
    tier = "Developing evidence";
    summary =
      "You have solid foundations. Finish the weak areas listed below before applying widely — the report only counts demonstrated evidence, not lesson clicks.";
  } else if (readiness >= 35) {
    tier = "Foundations built";
    summary =
      "You are building real skills. Focus on finishing core lessons with high mastery, solving independent challenges, and completing a first capstone.";
  } else {
    tier = "Early stage";
    summary =
      "Keep going. Complete lessons with mastery, solve exercises on your own, and build projects. Readiness grows only from demonstrated evidence.";
  }

  const strengths: string[] = [];
  const weaknesses: string[] = [];
  for (const c of components) {
    const ratio = c.score / c.max;
    if (ratio >= 0.8) strengths.push(`${c.label}: ${c.detail}.`);
    else if (ratio < 0.5) weaknesses.push(`${c.label}: ${c.detail}.`);
  }
  if (bossesPassed < 5) weaknesses.push("Boss assessments: pass more level bosses to prove combined skills.");
  if (!hasReport) weaknesses.push("Career report: generate and review this report after each major milestone.");

  const portfolioImprovements: string[] = [];
  if (repoProjects.length < 3) portfolioImprovements.push("Add GitHub repository links to at least three completed projects.");
  if (capstones.length < 2) portfolioImprovements.push("Complete two Level 11 capstone projects and write a short reflection in the project notes.");
  if (documentedCaps.length < 2) portfolioImprovements.push("Write a substantial README for each capstone (setup, architecture, tests, trade-offs).");
  if (interviewScores.length < 2) portfolioImprovements.push("Complete at least two mock interviews across different role types.");
  if (cleanDistinct < 20) portfolioImprovements.push("Solve more independent exercises without hints or solutions — aim for 20 clean solves.");
  if (levelProjects.length < 6) portfolioImprovements.push("Finish at least six level projects so each core skill has evidence.");
  if (!portfolioImprovements.length) portfolioImprovements.push("Your portfolio has strong coverage. Add a short demo video or deployed link to your top capstone.");

  const skill = (name: string, levelIds: string[] | null, evidenceText?: string): { skill: string; evidence: string; level: number } => {
    const ls = levelIds ? ALL_LESSONS.filter((l) => levelIds.includes(l.id)) : [];
    const done = ls.filter((l) => progMap.get(l.id)?.completed);
    const mastery = done.length
      ? Math.round(done.reduce((s, l) => s + Number(progMap.get(l.id)?.mastery ?? 0), 0) / done.length)
      : 0;
    return {
      skill: name,
      evidence: evidenceText ?? `${done.length}/${ls.length} lessons completed with ${mastery}% average mastery`,
      level: mastery,
    };
  };
  const demonstratedSkills = [
    skill("Python fundamentals", lessonsOfLevel(1).concat(lessonsOfLevel(2)).map((l) => l.id)),
    skill("Data structures", lessonsOfLevel(3).map((l) => l.id)),
    skill("Functions and modules", lessonsOfLevel(4).map((l) => l.id)),
    skill("Errors, files and OOP", lessonsOfLevel(5).map((l) => l.id)),
    skill("Git, tooling and quality habits", lessonsOfLevel(6).map((l) => l.id)),
    skill("SQL and databases", lessonsOfLevel(7).map((l) => l.id)),
    skill("APIs and backends", lessonsOfLevel(8).map((l) => l.id)),
    skill("Testing and code quality", lessonsOfLevel(9).map((l) => l.id)),
    skill("Advanced and specialized topics", lessonsOfLevel(10).map((l) => l.id)),
    skill("Career and interview skills", lessonsOfLevel(12).map((l) => l.id)),
    {
      skill: "Portfolio projects",
      evidence: `${completedProjects.length} project(s) completed, ${capstones.length} capstone(s)`,
      level: Math.round(Math.min(100, (levelProjects.length / 6) * 50 + (capstones.length / 3) * 50 * capEvalAvg)),
    },
    {
      skill: "Interview performance",
      evidence: interviewScores.length ? `Best mock interview score ${bestInterview} from ${interviewScores.length} session(s)` : "No completed mock interviews yet",
      level: Math.round(topTwoAvg),
    },
  ];

  const approvedSkills = new Set(["python", "sql", "git", "rest", "pytest", "fastapi", "flask", "csv", "json", "regex", "pandas", "numpy", "oop", "asyncio", "docker", "sqlite"]);
  const roleReasons: { title: string; fit: number; reason: string }[] = [];
  const l7 = lessonsOfLevel(7);
  const l8 = lessonsOfLevel(8);
  const l7Done = l7.filter((l) => progMap.get(l.id)?.completed).length;
  const l8Done = l8.filter((l) => progMap.get(l.id)?.completed).length;
  const has = (id: string) => completedProjects.some((p) => p.project_id === id);
  roleReasons.push({
    title: "Junior Python Developer",
    fit: clamp(Math.round(readiness * 0.9 + coreCoverage * 20)),
    reason: "General Python roles value core mastery, clean code, Git, and projects.",
  });
  roleReasons.push({
    title: "Junior Backend Developer",
    fit: clamp(Math.round((l7Done / Math.max(1, l7.length)) * 30 + (l8Done / Math.max(1, l8.length)) * 30 + (has("p-rest-task-api") ? 15 : 0) + (has("c-task-platform") || has("c-rest-auth") ? 20 : 0) + (interviewScores.length ? topTwoAvg * 0.15 : 0))),
    reason: "Requires SQL, REST APIs, authentication, testing, and a deployed API project.",
  });
  roleReasons.push({
    title: "Automation Developer",
    fit: clamp(Math.round((progMap.get("l5-2")?.completed ? 20 : 0) + (progMap.get("l10-2")?.completed ? 15 : 0) + (has("p-file-organizer") ? 20 : 0) + (has("c-file-automation") ? 25 : 0) + (has("p-github-publish") ? 10 : 0) + (gitProjectDone ? 10 : 0))),
    reason: "Focuses on file and workflow automation, scripting, APIs, and reliable logging.",
  });
  roleReasons.push({
    title: "Data Analyst",
    fit: clamp(Math.round((progMap.get("l10-2")?.completed ? 25 : 0) + (progMap.get("l7-3")?.completed ? 15 : 0) + (has("c-data-analysis") ? 35 : 0) + (has("p-expense-tracker") ? 10 : 0) + (quizzesPassed >= 20 ? 10 : 0))),
    reason: "Needs Pandas/SQL skills, data cleaning, visualisation, and an analysis report project.",
  });
  roleReasons.push({
    title: "QA Automation Engineer",
    fit: clamp(Math.round((l9Done / Math.max(1, l9.length)) * 30 + (has("p-quality-uplift") ? 25 : 0) + (has("p-rest-task-api") ? 10 : 0) + (interviewScores.length ? topTwoAvg * 0.25 : 0) + (bossesPassed >= 5 ? 10 : 0))),
    reason: "Testing is your strength: pytest, API tests, CI, and careful bug reports.",
  });
  roleReasons.push({
    title: "Data Engineer",
    fit: clamp(Math.round((progMap.get("l7-3")?.completed ? 20 : 0) + (progMap.get("l10-1")?.completed ? 15 : 0) + (has("c-scrape-pipeline") ? 30 : 0) + (has("c-expense-db") ? 15 : 0) + (has("c-deploy-ci") ? 15 : 0))),
    reason: "Builds on SQL, pipelines, concurrency, and deployment experience.",
  });
  roleReasons.sort((a, b) => b.fit - a.fit);

  return {
    readiness,
    tier,
    summary,
    components,
    strengths: strengths.slice(0, 5),
    weaknesses: weaknesses.slice(0, 5),
    jobTitles: roleReasons.slice(0, 4),
    portfolioImprovements: portfolioImprovements.slice(0, 5),
    interviewReadiness: Math.round((interviewScore / 15) * 100),
    interviewsCompleted: interviewScores.length,
    bestInterviewScore: bestInterview,
    demonstratedSkills,
    evidenceCount: {
      lessonsCompleted: [...progMap.values()].filter((r) => r.completed).length,
      independentSolved: cleanDistinct,
      projectsCompleted: completedProjects.length,
      capstonesCompleted: capstones.length,
      bossesPassed,
      quizzesPassed,
    },
  };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
function clamp(n: number): number {
  return Math.max(0, Math.min(100, n));
}
