"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, XCircle, Play, Lightbulb, Eye, RotateCcw, ShieldAlert } from "lucide-react";
import type { Exercise } from "@/lib/curriculum/types";
import { getRunner, type RunResult, type TestCaseIn } from "@/lib/runner";
import { useApp } from "./app-context";
import { RichText, Spinner } from "./ui";
import CodeEditor from "./code-editor";

export type SubmitPayload = {
  passed: boolean;
  hintsUsed: number;
  solutionViewed: boolean;
  code: string;
  durationSec: number;
  passedTests: number;
  totalTests: number;
};

export type SubmitOutcome = {
  passed?: boolean;
  message?: string;
  xpAwarded?: number;
  lessonCompleted?: boolean;
  mastery?: number;
};

type Stored = { code: string; stdin: string; hintsUsed: number; solutionViewed: boolean };

type Props = {
  storageKey: string;
  exercise: Exercise;
  title?: string;
  submit?: (payload: SubmitPayload) => Promise<SubmitOutcome | null | undefined>;
  tutorKey: { lessonId?: string | null; exerciseKind?: "guided" | "independent" | "easier" | null; sideId?: string | null; bossId?: string | null; title?: string };
  initialHintsUsed?: number;
  initialSolutionViewed?: boolean;
  onPassed?: (outcome: SubmitOutcome | null | undefined) => void;
  extraCheck?: (result: { passed: boolean; code: string; hintsUsed: number; solutionViewed: boolean }) => void;
};

function loadStored(key: string): Stored | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Stored>;
    if (typeof parsed.code !== "string") return null;
    return {
      code: parsed.code,
      stdin: typeof parsed.stdin === "string" ? parsed.stdin : "",
      hintsUsed: Number(parsed.hintsUsed) || 0,
      solutionViewed: Boolean(parsed.solutionViewed),
    };
  } catch {
    return null;
  }
}

function testsFor(exercise: Exercise): TestCaseIn[] {
  return exercise.tests.map((t, i) => ({
    name: t.name || `Check ${i + 1}`,
    input: t.input,
    expectedOutput: t.expectedOutput,
    code: t.code,
    hidden: Boolean(t.hidden),
  }));
}

export default function ExercisePanel({ storageKey, exercise, title, submit, tutorKey, initialHintsUsed = 0, initialSolutionViewed = false, onPassed, extraCheck }: Props) {
  const { tutor } = useApp();
  const [code, setCode] = useState(exercise.starter);
  const [stdin, setStdin] = useState(exercise.sampleInput ?? "");
  const [hintsUsed, setHintsUsed] = useState(initialHintsUsed);
  const [solutionViewed, setSolutionViewed] = useState(initialSolutionViewed);
  const [showSolution, setShowSolution] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [checkResult, setCheckResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [checking, setChecking] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; kind: "ok" | "warn" | "fail" | "xp" } | null>(null);
  const [pyLoading, setPyLoading] = useState(false);
  const startedAt = useRef<number>(Date.now());
  const loadedKey = useRef<string>("");

  // Load saved work when the exercise changes.
  useEffect(() => {
    if (loadedKey.current === storageKey) return;
    loadedKey.current = storageKey;
    const stored = loadStored(storageKey);
    setCode(stored?.code ?? exercise.starter);
    setStdin(stored?.stdin ?? exercise.sampleInput ?? "");
    setHintsUsed(Math.max(initialHintsUsed, stored?.hintsUsed ?? 0));
    setSolutionViewed(Boolean(initialSolutionViewed || stored?.solutionViewed));
    setShowSolution(false);
    setResult(null);
    setCheckResult(null);
    setFeedback(null);
    startedAt.current = Date.now();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  // Persist work in progress.
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ code, stdin, hintsUsed, solutionViewed } satisfies Stored));
    } catch {
      // ignore storage quota / privacy mode
    }
  }, [storageKey, code, stdin, hintsUsed, solutionViewed]);

  useEffect(() => {
    const unsub = getRunner().onStatus((s) => setPyLoading(s === "loading"));
    return unsub;
  }, []);

  const lastOutput = useMemo(() => {
    if (checkResult) {
      if (checkResult.fatal) return checkResult.fatal;
      if (checkResult.error) return `${checkResult.error.text}${checkResult.error.line ? ` (line ${checkResult.error.line})` : ""}`;
      const fail = checkResult.results.find((r) => !r.passed);
      if (fail) return `Check failed: ${fail.name} — ${fail.message}`;
      return "All checks passed.";
    }
    if (result) {
      if (result.fatal) return result.fatal;
      const text = [result.stdout, result.error ? `${result.error.text}${result.error.line ? ` (line ${result.error.line})` : ""}` : ""].filter(Boolean).join("\n");
      return text.slice(0, 1800) || "(no output)";
    }
    return "";
  }, [checkResult, result]);

  // Tell the tutor what the learner is working on.
  useEffect(() => {
    tutor.setContext({ ...tutorKey, code, lastOutput, hintsUsed });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, lastOutput, hintsUsed, tutorKey.lessonId, tutorKey.exerciseKind, tutorKey.sideId, tutorKey.bossId]);

  const runCode = useCallback(async () => {
    if (running) return;
    setRunning(true);
    setFeedback(null);
    const r = await getRunner().run(code, "run", [], exercise.kind === "io" ? stdin : "");
    setResult(r);
    setRunning(false);
  }, [code, exercise.kind, running, stdin]);

  const checkCode = useCallback(async () => {
    if (checking) return;
    if (!code.trim()) {
      setFeedback({ text: "The editor is empty. Write some code first.", kind: "warn" });
      return;
    }
    setChecking(true);
    setFeedback(null);
    const r = await getRunner().run(code, "tests", testsFor(exercise));
    setCheckResult(r);
    const passed = Boolean(r.ok) && r.results.length > 0 && r.results.every((t) => t.passed);
    const durationSec = Math.min(900, Math.round((Date.now() - startedAt.current) / 1000));
    const payload: SubmitPayload = {
      passed,
      hintsUsed,
      solutionViewed,
      code,
      durationSec,
      passedTests: r.results.filter((t) => t.passed).length,
      totalTests: r.results.length || exercise.tests.length,
    };
    extraCheck?.({ passed, code, hintsUsed, solutionViewed });
    if (passed) {
      setFeedback({ text: "All checks passed!", kind: "ok" });
    } else if (r.fatal) {
      setFeedback({ text: r.fatal, kind: "fail" });
    } else if (r.error) {
      setFeedback({ text: "The program crashed before the checks could run. Read the error below, fix it, and check again.", kind: "fail" });
    } else {
      setFeedback({ text: "Not all checks passed yet. Read the feedback for each check, change one thing, and try again.", kind: "fail" });
    }
    if (submit) {
      try {
        const outcome = await submit(payload);
        if (outcome) {
          if (outcome.message) setFeedback({ text: outcome.message, kind: passed ? (outcome.xpAwarded ? "xp" : "ok") : "fail" });
          if (passed) onPassed?.(outcome);
        }
      } catch {
        setFeedback({ text: "Your code result was computed, but saving it failed. Check your connection and press Check again.", kind: "warn" });
      }
    } else if (passed) {
      onPassed?.(null);
    }
    setChecking(false);
  }, [checking, code, exercise, extraCheck, hintsUsed, onPassed, solutionViewed, submit]);

  const resetCode = () => {
    setCode(exercise.starter);
    setStdin(exercise.sampleInput ?? "");
    setResult(null);
    setCheckResult(null);
    setFeedback(null);
  };

  const total = exercise.tests.length;
  const hiddenCount = exercise.tests.filter((t) => t.hidden).length;
  const allHintsShown = hintsUsed >= exercise.hints.length;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-line bg-surface2/50 p-4">
        {title && <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-accent">{title}</div>}
        <RichText text={exercise.prompt} className="text-sm text-fg" />
        {exercise.requirements.length > 0 && (
          <ul className="mt-3 space-y-1 text-sm text-muted">
            {exercise.requirements.map((req, i) => (
              <li key={i} className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                <RichText text={req} className="[&>p]:leading-snug" />
              </li>
            ))}
          </ul>
        )}
        <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted">
          <span className="chip">{total} check{total === 1 ? "" : "s"}</span>
          {hiddenCount > 0 && <span className="chip">{hiddenCount} hidden check{hiddenCount === 1 ? "" : "s"}</span>}
          <span className="chip">Basics demonstrated: {exercise.tests.filter((t) => !t.hidden).length}</span>
        </div>
      </div>

      {exercise.sampleOutput && (
        <div className="rounded-xl border border-line bg-surface2/40 p-3 text-xs text-muted">
          <span className="font-semibold text-fg">Example output:</span>
          <pre className="mt-1 whitespace-pre-wrap font-mono text-xs text-fg">{exercise.sampleOutput}</pre>
        </div>
      )}

      <CodeEditor value={code} onChange={setCode} ariaLabel={`Code editor for ${title ?? "exercise"}`} />

      {exercise.kind === "io" && (
        <div>
          <label className="label" htmlFor={`${storageKey}-stdin`}>
            Program input (sent to <code className="code-inline">input()</code>) — one value per line
          </label>
          <textarea
            id={`${storageKey}-stdin`}
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            rows={3}
            className="input mt-1 w-full font-mono text-sm"
            placeholder="Values your program reads with input(), one per line"
            spellCheck={false}
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={runCode} disabled={running || checking} className="btn-soft">
          <Play size={15} /> {running ? "Running…" : "Run code"}
        </button>
        <button type="button" onClick={checkCode} disabled={checking || running} className="btn-primary">
          {checking ? "Checking…" : "Check answer"}
        </button>
        <button type="button" onClick={resetCode} className="btn-ghost" title="Restore the starter code">
          <RotateCcw size={15} /> Reset
        </button>
        {(running || checking || pyLoading) && <span className="text-xs text-muted"><Spinner label={pyLoading ? "Loading Python runtime (first run only)…" : "Running Python…"} /></span>}
      </div>

      {feedback && (
        <div
          className={`rounded-xl border p-3 text-sm ${
            feedback.kind === "ok"
              ? "border-success/50 bg-success/10"
              : feedback.kind === "xp"
                ? "border-gold/50 bg-gold/10"
                : feedback.kind === "warn"
                  ? "border-gold/40 bg-gold/5"
                  : "border-danger/40 bg-danger/5"
          }`}
          role="status"
        >
          <RichText text={feedback.text} />
        </div>
      )}

      {result && !checking && (
        <div className="rounded-xl border border-line bg-[#0d1117] p-3 text-xs text-[#e6edf3]">
          <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-wide text-[#8b949e]">
            <span>Run output</span>
            <span>{result.fatal ? "stopped" : result.timeout ? "timed out" : `${result.ms} ms`}</span>
          </div>
          {result.fatal ? (
            <pre className="whitespace-pre-wrap font-mono text-[#f0883e]">{result.fatal}</pre>
          ) : (
            <>
              {result.stdout && <pre className="whitespace-pre-wrap font-mono">{result.stdout}</pre>}
              {!result.stdout && !result.error && <pre className="font-mono text-[#8b949e]">(program finished with no output)</pre>}
              {result.error && (
                <pre className="mt-2 whitespace-pre-wrap font-mono text-[#f85149]">
                  {result.error.text}
                  {result.error.line ? `\n  → line ${result.error.line}` : ""}
                </pre>
              )}
            </>
          )}
        </div>
      )}

      {checkResult && !checking && (
        <div className="space-y-2">
          {checkResult.fatal && (
            <div className="flex items-start gap-2 rounded-xl border border-danger/40 bg-danger/5 p-3 text-sm">
              <ShieldAlert size={16} className="mt-0.5 shrink-0 text-danger" />
              <RichText text={checkResult.fatal} />
            </div>
          )}
          {checkResult.error && (
            <div className="rounded-xl border border-danger/40 bg-danger/5 p-3 text-sm">
              <div className="font-semibold text-danger">Your program crashed before the checks ran</div>
              <pre className="mt-1 whitespace-pre-wrap font-mono text-xs text-fg">
                {checkResult.error.text}
                {checkResult.error.line ? ` (line ${checkResult.error.line})` : ""}
              </pre>
              {checkResult.stdout && <pre className="mt-2 whitespace-pre-wrap font-mono text-xs text-muted">Output before the error:\n{checkResult.stdout}</pre>}
              <p className="mt-2 text-xs text-muted">Open the Tutor and ask “Why isn't my code working?” — it can see this error.</p>
            </div>
          )}
          {checkResult.results.map((r, i) => (
            <div
              key={i}
              className={`rounded-xl border p-3 text-sm ${r.passed ? "border-success/40 bg-success/5" : "border-danger/40 bg-danger/5"}`}
            >
              <div className="flex items-center gap-2 font-medium">
                {r.passed ? <CheckCircle2 size={16} className="text-success" /> : <XCircle size={16} className="text-danger" />}
                <span>{r.name}</span>
                {r.hidden && <span className="chip ml-auto">hidden check</span>}
              </div>
              {!r.passed && r.message && <pre className="mt-2 whitespace-pre-wrap font-mono text-xs text-fg">{r.message}</pre>}
            </div>
          ))}
        </div>
      )}

      <div className="rounded-xl border border-line bg-surface2/40 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <Lightbulb size={15} className="text-gold" />
          <span className="text-sm font-medium">Hints</span>
          <span className="text-xs text-muted">({hintsUsed}/{exercise.hints.length} revealed)</span>
          <div className="ml-auto flex flex-wrap gap-2">
            {!allHintsShown && (
              <button type="button" onClick={() => setHintsUsed((n) => Math.min(exercise.hints.length, n + 1))} className="btn-soft text-xs">
                Reveal hint {hintsUsed + 1}
              </button>
            )}
            {!solutionViewed && (
              <button
                type="button"
                onClick={() => {
                  setSolutionViewed(true);
                  setShowSolution(true);
                }}
                className="btn-ghost text-xs"
                title="Viewing the solution lowers the XP for this exercise"
              >
                <Eye size={14} /> Show worked solution
              </button>
            )}
          </div>
        </div>
        {hintsUsed === 0 && <p className="mt-2 text-xs text-muted">Try the exercise first. Hints get more specific one at a time — using fewer hints earns more XP.</p>}
        {hintsUsed > 0 && (
          <ul className="mt-2 space-y-2">
            {exercise.hints.slice(0, hintsUsed).map((h, i) => (
              <li key={i} className="rounded-lg border border-line bg-surface p-2.5 text-sm">
                <span className="mr-1 font-semibold text-gold">Hint {i + 1}:</span>
                <RichText text={h} className="inline-block align-top [&>p]:inline" />
              </li>
            ))}
          </ul>
        )}
        {allHintsShown && !showSolution && (
          <p className="mt-2 text-xs text-muted">All hints are visible. If you are still stuck, that is normal — open the worked solution, read it line by line, then close it and type the answer yourself.</p>
        )}
        {showSolution && solutionViewed && (
          <div className="mt-3 space-y-2">
            <div className="text-xs text-muted">
              Worked solution{solutionViewed && !checkResult?.ok ? " — using it lowers XP for this exercise" : ""}. Read each line and the reason it works, then try again without it.
            </div>
            <CodeEditor value={exercise.solution} onChange={() => {}} readOnly minHeight="120px" ariaLabel="Worked solution" />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setCode(exercise.solution)} className="btn-soft text-xs">
                Load solution into editor
              </button>
              <button type="button" onClick={() => setShowSolution(false)} className="btn-ghost text-xs">
                Hide solution
              </button>
            </div>
          </div>
        )}
        {solutionViewed && !showSolution && (
          <div className="mt-2 text-xs text-muted">
            Worked solution was viewed for this exercise.{" "}
            <button type="button" className="link" onClick={() => setShowSolution(true)}>
              Show it again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
