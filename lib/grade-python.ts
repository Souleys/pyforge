// Server-side Python grading with the same Pyodide harness the browser uses.
// Learner code still runs in the browser for practice. Official pass/fail,
// hidden tests, quiz answers and solutions stay on the server.
import { PY_HARNESS } from "./python-harness";
import type { TestCase } from "./curriculum/types";

export type GradeRunResult = {
  ok: boolean;
  stdout: string;
  error: { type: string; message: string; line: number | null; text: string } | null;
  results: { name: string; passed: boolean; hidden: boolean; message: string }[];
  ms: number;
  fatal?: string;
  timeout?: boolean;
};

type PyodideLike = {
  runPython: (code: string) => unknown;
  globals: { get: (name: string) => ((...args: string[]) => string) & { destroy?: () => void } };
};

declare global {
  // eslint-disable-next-line no-var
  var __pyforgePyodide: Promise<PyodideLike> | undefined;
}

async function loadRuntime(): Promise<PyodideLike> {
  if (!globalThis.__pyforgePyodide) {
    globalThis.__pyforgePyodide = (async () => {
      const { loadPyodide } = await import("pyodide");
      const py = (await loadPyodide()) as unknown as PyodideLike;
      py.runPython(PY_HARNESS);
      return py;
    })().catch((err) => {
      globalThis.__pyforgePyodide = undefined;
      throw err;
    });
  }
  return globalThis.__pyforgePyodide;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export async function gradePython(code: string, tests: TestCase[], timeoutMs = 12000): Promise<GradeRunResult> {
  const started = Date.now();
  try {
    const py = await withTimeout(loadRuntime(), 45000);
    const fn = py.globals.get("pyforge_run");
    let raw: string;
    try {
      raw = await withTimeout(
        Promise.resolve(fn(String(code ?? "").slice(0, 20000), "tests", JSON.stringify(tests), "")),
        timeoutMs
      );
    } finally {
      if (fn && typeof fn.destroy === "function") fn.destroy();
    }
    const parsed = JSON.parse(String(raw)) as GradeRunResult;
    return {
      ok: Boolean(parsed.ok),
      stdout: String(parsed.stdout ?? ""),
      error: parsed.error ?? null,
      results: Array.isArray(parsed.results) ? parsed.results : [],
      ms: Number(parsed.ms ?? Date.now() - started),
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (message === "timeout") {
      globalThis.__pyforgePyodide = undefined;
      return {
        ok: false,
        stdout: "",
        error: null,
        results: [],
        ms: Date.now() - started,
        timeout: true,
        fatal: "Your program took too long and was stopped. Check that every loop ends.",
      };
    }
    return {
      ok: false,
      stdout: "",
      error: null,
      results: [],
      ms: Date.now() - started,
      fatal: "The grader could not run Python on the server. Try again in a moment.",
    };
  }
}

export async function gradeProjectFiles(
  files: Record<string, string>,
  checks: { id: string; title: string; code: string }[]
): Promise<{ id: string; title: string; passed: boolean; message: string }[]> {
  const py = await loadRuntime();
  const setup = [
    "import os, pathlib",
    "root = pathlib.Path('/home/pyodide/project')",
    "root.mkdir(parents=True, exist_ok=True)",
    "os.chdir(root)",
    ...Object.entries(files).map(([name, content]) => {
      const safe = name.replace(/[^A-Za-z0-9._/-]/g, "");
      return `pathlib.Path(${JSON.stringify(safe)}).write_text(${JSON.stringify(String(content).slice(0, 40000))}, encoding='utf-8')`;
    }),
  ].join("\n");
  py.runPython(setup);
  const out: { id: string; title: string; passed: boolean; message: string }[] = [];
  for (const check of checks) {
    try {
      py.runPython(check.code);
      out.push({ id: check.id, title: check.title, passed: true, message: "" });
    } catch (err) {
      out.push({ id: check.id, title: check.title, passed: false, message: err instanceof Error ? err.message : String(err) });
    }
  }
  return out;
}

export function publicTestResults(results: GradeRunResult["results"]) {
  return results.map((r) => ({
    name: r.name,
    passed: r.passed,
    hidden: Boolean(r.hidden),
    message: r.hidden && !r.passed ? r.message || "This hidden check did not pass." : r.message,
  }));
}
