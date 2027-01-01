// Run with: npx tsx scripts/validate.ts
// Loads real CPython (Pyodide in Node) and verifies every example, exercise solution,
// boss challenge and side quest against the same harness the browser uses.
import { loadPyodide } from "pyodide";
import { PY_HARNESS } from "../lib/python-harness";
import {
  ALL_LESSONS,
  BOSSES,
  SIDE_QUESTS,
  LESSON_MAP,
  PROJECT_MAP,
  PROJECTS,
  LEVELS,
} from "../lib/curriculum";
import type { Exercise, TestCase } from "../lib/curriculum/types";
import { recallForLesson } from "../lib/curriculum/recall";

const failures: string[] = [];
const notes: string[] = [];

function norm(text: string): string {
  const lines = text.replace(/\r\n/g, "\n").split("\n").map((l) => l.trimEnd());
  while (lines.length && lines[lines.length - 1] === "") lines.pop();
  return lines.join("\n");
}

async function main() {
  const py = await loadPyodide();
  py.runPython(PY_HARNESS);
  const runFn = py.globals.get("pyforge_run") as (code: string, mode: string, tests: string, stdin: string) => string;
  const run = (code: string, mode: string, tests: TestCase[], stdin = "") =>
    JSON.parse(runFn(code, mode, JSON.stringify(tests), stdin)) as {
      ok: boolean;
      stdout: string;
      error: { text: string; line: number | null } | null;
      results: { name: string; passed: boolean; message: string }[];
    };

  // 1. Data integrity
  const ids = new Set(ALL_LESSONS.map((l) => l.id));
  for (const l of ALL_LESSONS) {
    for (const pre of l.prerequisites) {
      if (!ids.has(pre)) failures.push(`${l.id}: unknown prerequisite ${pre}`);
    }
    for (const q of l.quiz) {
      if ((q.type === "mcq" || q.type === "predict" || q.type === "bug") && (q.answer < 0 || q.answer >= q.options.length)) {
        failures.push(`${l.id}/${q.id}: answer index out of range`);
      }
      if (q.type === "short" && q.accepted.length === 0) failures.push(`${l.id}/${q.id}: no accepted answers`);
    }
    if (!l.explain.length || !l.examples.length || !l.guided || !l.independent || l.quiz.length < 3) {
      failures.push(`${l.id}: missing scaffold stages`);
    }
    if (["l9-3", "l9-4", "l10-3", "l10-4", "l10-5", "l10-6", "l12-3", "l12-4"].includes(l.id)) {
      if (l.explain.length < 1 || l.examples.length < 1 || l.quiz.length < 4) failures.push(`${l.id}: new lesson is too thin`);
      if (!l.independent.tests.some((t) => t.hidden)) failures.push(`${l.id}: independent exercise needs a hidden test`);
    }
  }
  for (const p of PROJECTS) {
    for (const req of p.requires) if (!ids.has(req)) failures.push(`project ${p.id}: unknown lesson requirement ${req}`);
    for (const m of p.milestones) if (!m.title) failures.push(`project ${p.id}: empty milestone`);
  }
  for (const b of BOSSES) {
    for (const req of b.requires) if (!ids.has(req)) failures.push(`boss ${b.id}: unknown requirement ${req}`);
  }
  for (const s of SIDE_QUESTS) {
    if (!LESSON_MAP[s.relatedLesson]) failures.push(`side ${s.id}: unknown related lesson ${s.relatedLesson}`);
  }
  for (const lvl of LEVELS) {
    if (lvl.id !== 11 && !ALL_LESSONS.some((l) => l.level === lvl.id)) failures.push(`level ${lvl.id}: no lessons`);
  }

  // 2. Examples (runnable Python only)
  let examplesChecked = 0;
  for (const l of ALL_LESSONS) {
    for (const ex of l.examples) {
      if (ex.language && ex.language !== "python") continue;
      if (
        ex.code.includes("input(") ||
        /sample run/i.test(ex.output) ||
        ex.code.includes("perf_counter") ||
        ex.code.includes("logging.basicConfig")
      ) {
        notes.push(`${l.id}: skipped output check for interactive/timed example "${ex.title}"`);
        continue;
      }
      const res = run(ex.code, "run", []);
      examplesChecked++;
      if (!res.ok) {
        failures.push(`${l.id} example "${ex.title}": raised ${res.error?.text} (line ${res.error?.line})`);
      } else if (norm(res.stdout) !== norm(ex.output)) {
        failures.push(`${l.id} example "${ex.title}": output mismatch\n--- expected ---\n${ex.output}\n--- got ---\n${res.stdout}`);
      }
    }
  }

  // 3. Exercises
  let exercisesChecked = 0;
  function checkExercise(label: string, ex: Exercise, checkStarter = true) {
    exercisesChecked++;
    const tests = ex.tests;
    if (!tests.length) {
      failures.push(`${label}: no tests`);
      return;
    }
    const res = run(ex.solution, "tests", tests);
    if (!res.ok) {
      const detail = res.results.filter((r) => !r.passed).map((r) => `${r.name}: ${r.message}`).join(" | ");
      failures.push(`${label}: solution fails tests -> ${detail || res.error?.text}`);
    }
    // Starter should not already pass every test (otherwise the exercise is trivial).
    if (checkStarter) {
      const starter = run(ex.starter, "tests", tests);
      if (starter.ok) failures.push(`${label}: starter already passes all tests`);
    }
  }
  for (const l of ALL_LESSONS) {
    checkExercise(`${l.id} guided`, l.guided);
    checkExercise(`${l.id} independent`, l.independent);
    checkExercise(`${l.id} easier`, l.remediation.easier, false);
    const recall = recallForLesson(l.id);
    if (!recall) failures.push(`${l.id}: missing recall task`);
    else {
      checkExercise(`${l.id} recall`, recall.coding, false);
      if (!recall.blanks.length || recall.blanks.some((b) => !b.accepted.length || !b.code.includes("____"))) {
        failures.push(`${l.id}: recall blank is incomplete`);
      }
    }
  }
  for (const b of BOSSES) checkExercise(`${b.id} challenge`, b.challenge);
  for (const s of SIDE_QUESTS) checkExercise(`${s.id} challenge`, s.challenge);

  console.log(`Checked ${ALL_LESSONS.length} lessons, ${PROJECTS.length} projects, ${BOSSES.length} bosses, ${SIDE_QUESTS.length} side quests, ${examplesChecked} runnable examples, ${exercisesChecked} exercises.`);
  if (notes.length) console.log(`Notes (${notes.length}):\n` + notes.join("\n"));
  if (failures.length) {
    console.error(`\nFAILURES (${failures.length}):\n` + failures.join("\n\n"));
    process.exit(1);
  }
  console.log("ALL CURRICULUM CHECKS PASSED");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
