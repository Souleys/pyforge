"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, Check, Lock, Play, RotateCcw, Clock, Zap, CheckCircle2, Lightbulb, Wrench, Target,
} from "lucide-react";
import { LEVELS } from "@/lib/curriculum/levels";
import type { Example } from "@/lib/curriculum/types";
import type { PublicLesson } from "@/lib/public-content";
import { getRunner, type RunResult } from "@/lib/runner";
import { useApp } from "./app-context";
import { PageLoader, ProgressBar, RichText, Pill } from "./ui";
import CodeEditor from "./code-editor";
import ExercisePanel, { type SubmitOutcome, type SubmitPayload } from "./exercise-panel";
import Quiz, { type QuizOutcome } from "./quiz";
import ReadAloudButton, { ReadAloudNote } from "./read-aloud";
import { ReadAlongInline, ReadAlongRichText } from "./read-along-text";
import { lessonRaScript } from "@/lib/readalong";
import { scrollPageToTop } from "@/lib/scroll";

type TabId = "explain" | "examples" | "guided" | "independent" | "quiz" | "reinforce";

function ExampleCard({ lesson, example, index, viewed, onStudied }: { lesson: { id: string }; example: Example; index: number; viewed: boolean; onStudied: (index: number) => void }) {
  const runnable = (example.language ?? "python") === "python";
  const needsStdin = runnable && /input\s*\(/.test(example.code);
  const [code, setCode] = useState(example.code);
  const [stdin, setStdin] = useState("");
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const storageKey = `pf:example:${lesson.id}:${index}`;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setCode(saved);
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  const run = async () => {
    if (running) return;
    setRunning(true);
    try {
      localStorage.setItem(storageKey, code);
    } catch {
      // ignore
    }
    const r = await getRunner().run(code, "run", [], needsStdin ? stdin : "");
    setResult(r);
    setRunning(false);
    onStudied(index);
  };

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line p-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-accent">Example {index + 1}</div>
          <h3 className="mt-0.5 text-base font-semibold">{example.title}</h3>
          <RichText text={example.goal} className="mt-1 text-sm text-muted" />
        </div>
        {viewed && <Pill tone="success"><Check size={11} /> Studied</Pill>}
      </div>
      <div className="space-y-4 p-4">
        {runnable ? (
          <>
            <p className="text-xs text-muted">You can edit this example and run it. Predict the output before you press Run.</p>
            <CodeEditor value={code} onChange={setCode} ariaLabel={`Example: ${example.title}`} minHeight="120px" />
            {needsStdin && (
              <div>
                <label className="label" htmlFor={`${storageKey}-stdin`}>Input for <code className="code-inline">input()</code> — one value per line</label>
                <textarea id={`${storageKey}-stdin`} value={stdin} onChange={(e) => setStdin(e.target.value)} rows={2} className="input font-mono text-sm" placeholder="Type the input your program should receive" spellCheck={false} />
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={run} disabled={running} className="btn-primary text-sm">
                <Play size={14} /> {running ? "Running…" : "Run example"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCode(example.code);
                  setResult(null);
                }}
                className="btn-ghost text-sm"
              >
                <RotateCcw size={14} /> Reset
              </button>
            </div>
          </>
        ) : (
          <div>
            <div className="mb-1 text-xs uppercase tracking-wide text-muted">{example.language} (read-only on this platform)</div>
            <pre className="overflow-x-auto rounded-xl border border-line bg-[#0d1117] p-3 font-mono text-xs text-[#e6edf3]"><code>{example.code}</code></pre>
            {!viewed && (
              <button type="button" onClick={() => onStudied(index)} className="btn-soft mt-2 text-xs">
                <Check size={14} /> I have studied this example
              </button>
            )}
          </div>
        )}

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface2/40 p-3">
            <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">{needsStdin ? "Output for the sample run shown" : "Expected output"}</div>
            <pre className="whitespace-pre-wrap font-mono text-xs text-fg">{example.output}</pre>
          </div>
          {result && (
            <div className="rounded-xl border border-line bg-[#0d1117] p-3 text-xs text-[#e6edf3]">
              <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-wide text-[#8b949e]">
                <span>Your run</span>
                <span>{result.fatal ? "stopped" : `${result.ms} ms`}</span>
              </div>
              {result.fatal ? (
                <pre className="whitespace-pre-wrap font-mono text-[#f0883e]">{result.fatal}</pre>
              ) : (
                <>
                  {result.stdout && <pre className="whitespace-pre-wrap font-mono">{result.stdout}</pre>}
                  {!result.stdout && !result.error && <pre className="font-mono text-[#8b949e]">(no output)</pre>}
                  {result.error && (
                    <pre className="mt-1 whitespace-pre-wrap font-mono text-[#f85149]">
                      {result.error.text}{result.error.line ? `\n  → line ${result.error.line}` : ""}
                    </pre>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        <div>
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">Line by line — what happens when it runs</div>
          <ol className="space-y-1.5 text-sm">
            {example.walkthrough.map((w, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="shrink-0 rounded-md bg-surface2 px-1.5 py-0.5 font-mono text-[11px] text-accent">L{w.lines}</span>
                <RichText text={w.note} className="text-sm text-muted [&_p]:leading-snug" />
              </li>
            ))}
          </ol>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface2/30 p-3">
            <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-danger">Common mistakes</div>
            <ul className="list-disc space-y-1 pl-4 text-sm text-muted">
              {example.mistakes.map((m, i) => (
                <li key={i}><RichText text={m} className="[&_p]:inline [&_p]:leading-snug" /></li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-line bg-surface2/30 p-3">
            <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-success">How it could be better</div>
            <RichText text={example.improve ?? "Clear names and small functions make this example easy to read and change."} className="text-sm text-muted" />
          </div>
        </div>

        <div className="rounded-xl border border-accent/30 bg-accent/5 p-3 text-sm">
          <span className="font-semibold text-accent">Try it yourself: </span>
          <RichText text={example.tryIt} className="inline-block align-top [&_p]:inline" />
        </div>
      </div>
    </div>
  );
}

export default function LessonPlayer({ lessonId }: { lessonId: string }) {
  const { state, post, toast, tutor } = useApp();
  const [lesson, setLesson] = useState<PublicLesson | null>(null);
  const [lessonError, setLessonError] = useState<string | null>(null);
  const progress = state?.lessons[lessonId];
  const [tab, setTab] = useState<TabId>("explain");
  const lastLesson = useRef<string>("");

  useEffect(() => {
    let cancelled = false;
    setLesson(null);
    setLessonError(null);
    fetch(`/api/content/lesson/${encodeURIComponent(lessonId)}`, { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (!res.ok) {
          setLessonError(String(data.error ?? "Could not load this lesson."));
          return;
        }
        setLesson(data.lesson as PublicLesson);
      })
      .catch(() => {
        if (!cancelled) setLessonError("Could not load this lesson.");
      });
    getRunner();
    return () => {
      cancelled = true;
    };
  }, [lessonId]);

  const steps = progress?.steps ?? {};
  const guidedSolved = Boolean(steps.guided?.solved);
  const independentSolved = Boolean(steps.independent?.solved);
  const quizPassed = (progress?.bestQuiz ?? 0) >= 70;
  const examplesViewed = useMemo(() => {
    const map = steps.examples ?? {};
    return lesson ? lesson.examples.filter((_, i) => map[String(i)]).length : 0;
  }, [lesson, steps.examples]);

  // When the lesson changes, open the first stage that still needs work.
  useEffect(() => {
    if (!lesson || lastLesson.current === lessonId) return;
    lastLesson.current = lessonId;
    const pr = state?.lessons[lessonId];
    const st = pr?.steps ?? {};
    if (!st.explain) setTab("explain");
    else if (lesson.examples.some((_, i) => !st.examples?.[String(i)])) setTab("examples");
    else if (!st.guided?.solved) setTab("guided");
    else if (!st.independent?.solved) setTab("independent");
    else if ((pr?.bestQuiz ?? 0) < 70) setTab("quiz");
    else setTab("reinforce");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId, lesson]);

  // General lesson context for the tutor on reading / quiz tabs.
  useEffect(() => {
    if (!lesson) return;
    if (tab === "explain" || tab === "examples" || tab === "quiz") {
      tutor.setContext({ lessonId: lesson.id, title: lesson.title });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, lessonId]);

  const recordSilent = useCallback(
    async (type: string, extra: Record<string, unknown> = {}) => {
      if (!lesson) return;
      await post(`/api/lessons/${lesson.id}/events`, { type, ...extra });
    },
    [lesson, post]
  );

  if (!state || (!lesson && !lessonError)) return <PageLoader />;
  if (!lesson) {
    return (
      <div className="card p-8 text-center">
        <h1 className="text-lg font-semibold">Lesson not found</h1>
        <p className="mt-2 text-sm text-muted">{lessonError ?? `The lesson “${lessonId}” does not exist.`} Pick a lesson from the progression map.</p>
        <Link href="/learn" className="btn-primary mt-4">Back to the map</Link>
      </div>
    );
  }

  const level = LEVELS.find((lv) => lv.id === lesson.level);
  const raOwner = `lesson:${lesson.id}`;
  const raScript = lessonRaScript(lesson);
  const next = lesson.nextLessonId ? state.catalog.lessons.find((l) => l.id === lesson.nextLessonId) : null;
  const locked = progress?.status === "locked";
  const prereqTitles = lesson.prerequisites.filter((p) => !state.lessons[p]?.completed);

  if (locked) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Link href="/learn" className="link inline-flex items-center gap-1 text-sm"><ArrowLeft size={14} /> Progression map</Link>
        <div className="card p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-surface2 text-muted"><Lock size={22} /></span>
          <h1 className="mt-4 text-xl font-bold">This lesson is locked</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            <strong className="text-fg">{lesson.title}</strong> builds on earlier ideas. Finish the prerequisite lessons first so the explanations make sense.
          </p>
          <div className="mt-4 space-y-2">
            {prereqTitles.map((p) => (
              <Link key={p} href={`/learn/${p}`} className="btn-soft mx-auto flex w-full max-w-sm justify-between text-sm">
                <span>{state.catalog.lessons.find((l) => l.id === p)?.title ?? p}</span>
                <ArrowRight size={15} />
              </Link>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {state.nextLesson && (
              <Link href={`/learn/${state.nextLesson.id}`} className="btn-primary">Go to your next lesson: {state.nextLesson.title}</Link>
            )}
            <Link href="/learn" className="btn-ghost">Back to map</Link>
          </div>
          <p className="mt-6 text-left text-xs text-muted">
            <strong className="text-fg">Why lock lessons?</strong> Skipping ahead usually causes confusion later. Mastery-gated progression means each lesson is built on ideas you have already demonstrated. You can still revisit any completed lesson at any time.
          </p>
        </div>
      </div>
    );
  }

  const tabs: { id: TabId; label: string; short: string; done: boolean; hint?: string }[] = [
    { id: "explain", label: "Explain", short: "1", done: Boolean(steps.explain) },
    { id: "examples", label: `Examples ${examplesViewed}/${lesson.examples.length}`, short: "2", done: examplesViewed >= lesson.examples.length },
    { id: "guided", label: "Guided practice", short: "3", done: guidedSolved },
    { id: "independent", label: "Independent practice", short: "4", done: independentSolved },
    { id: "quiz", label: "Knowledge check", short: "5", done: quizPassed, hint: progress?.bestQuiz ? `${progress.bestQuiz}%` : undefined },
    { id: "reinforce", label: "Reinforce", short: "6", done: Boolean(steps.remediationViewed) },
  ];

  const selectTab = (next: TabId) => {
    setTab(next);
    scrollPageToTop();
  };

  const submitExercise = (kind: "guided" | "independent") => async (payload: SubmitPayload): Promise<SubmitOutcome> => {
    const r = await post(`/api/lessons/${lesson.id}/events`, {
      type: kind === "guided" ? "guided_result" : "independent_result",
      ...payload,
    });
    const res = r.data?.result as SubmitOutcome | undefined;
    if (!r.ok) return { message: r.error };
    return res ?? {};
  };

  const idx = lesson.index;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/learn" className="link inline-flex items-center gap-1 text-sm"><ArrowLeft size={14} /> Progression map</Link>
        <span className="text-xs text-muted">Lesson {idx + 1} of {lesson.total}</span>
      </div>

      <header className="card p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ backgroundColor: (level?.color ?? "#888") + "22", color: level?.color ?? "#888" }}>
            Level {lesson.level} · {level?.title}
          </span>
          {progress?.completed ? <Pill tone="success"><CheckCircle2 size={11} /> Completed</Pill> : null}
        </div>
        <h1 className="mt-2 text-2xl font-bold"><ReadAlongInline text={lesson.title} owner={raOwner} /></h1>
        <p className="mt-1 text-sm text-muted"><ReadAlongInline text={lesson.tagline} owner={raOwner} /></p>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted">
          <span className="flex items-center gap-1"><Clock size={13} /> {lesson.minutes} min</span>
          <span className="flex items-center gap-1"><Zap size={13} className="text-gold" /> +{lesson.xp} XP bonus + exercise XP</span>
          <span>Mastery {progress?.mastery ?? 0}%</span>
        </div>
        <ProgressBar value={progress?.mastery ?? 0} className="mt-2" tone={progress?.completed ? "success" : "accent"} />
        {progress?.completed && (
          <div className="mt-4 rounded-xl border border-success/40 bg-success/10 p-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span><strong>Lesson complete.</strong> Revisit any stage to strengthen mastery — re-solving exercises earns +{5} XP up to twice.</span>
              {next ? (
                <Link href={`/learn/${next.id}`} className="btn-primary text-sm">Next: {next.title} <ArrowRight size={14} /></Link>
              ) : (
                <Link href="/learn" className="btn-soft text-sm">Back to the map</Link>
              )}
            </div>
          </div>
        )}
        <div className="mt-4 rounded-xl border border-line bg-surface2/50 p-3 text-sm">
          <div className="text-xs font-semibold uppercase tracking-wide text-muted">Before you start — what you already know</div>
          <RichText text={lesson.connectsFrom} className="mt-1 text-sm text-muted" />
        </div>
      </header>

      {/* Stepper */}
      <nav className="grid grid-cols-3 gap-1.5 sm:grid-cols-6" aria-label="Lesson stages">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => selectTab(t.id)}
              className={`flex min-w-0 items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-[11px] font-semibold transition sm:gap-2 sm:px-3 sm:text-xs ${
                active ? "border-accent bg-accent/15 text-accent" : t.done ? "border-success/40 bg-success/5 text-fg" : "border-line bg-surface text-muted hover:text-fg"
              }`}
              aria-current={active ? "step" : undefined}
            >
              <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${t.done ? "bg-success/20 text-success" : active ? "bg-accent text-[#06231f]" : "bg-surface2"}`}>
                {t.done ? <Check size={12} /> : t.short}
              </span>
              {t.label}
              {t.hint && <span className="rounded bg-surface2 px-1 text-[10px] text-muted">{t.hint}</span>}
            </button>
          );
        })}
      </nav>

      {/* Stage 1: Explain */}
      {tab === "explain" && (
        <div className="space-y-4 fade-up">
          <div className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold uppercase tracking-wide text-accent">Stage 1 · Explain</div>
              <div className="flex items-center gap-2">
                <ReadAloudNote />
                <ReadAloudButton id={raOwner} script={raScript} what="this lesson" />
              </div>
            </div>
            <h2 className="mt-1 text-lg font-bold"><span data-ra-owner={raOwner}>What you will be able to do</span></h2>
            <ul className="mt-2 space-y-1.5 text-sm text-muted">
              {lesson.objectives.map((o, i) => (
                <li key={i} className="flex gap-2"><Target size={14} className="mt-0.5 shrink-0 text-accent" /><ReadAlongRichText text={o} owner={raOwner} className="[&_p]:leading-snug" /></li>
              ))}
            </ul>
          </div>
          {lesson.explain.map((block, i) => (
            <article key={i} className="card p-5">
              <h3 className="text-base font-bold"><ReadAlongInline text={block.heading} owner={raOwner} /></h3>
              <ReadAlongRichText text={block.body} owner={raOwner} className="mt-2 text-sm text-fg/90" />
              {block.analogy && (
                <div className="mt-3 rounded-xl border border-accent2/30 bg-accent2/5 p-3 text-sm">
                  <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-accent2"><span data-ra-owner={raOwner}>Analogy</span></div>
                  <ReadAlongRichText text={block.analogy} owner={raOwner} className="text-muted" />
                </div>
              )}
              {block.professional && (
                <div className="mt-3 rounded-xl border border-line bg-surface2/40 p-3 text-sm">
                  <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted"><span data-ra-owner={raOwner}>In professional work</span></div>
                  <ReadAlongRichText text={block.professional} owner={raOwner} className="text-muted" />
                </div>
              )}
            </article>
          ))}
          <div className="card p-5">
            <h3 className="text-base font-bold"><span data-ra-owner={raOwner}>Lesson vocabulary</span></h3>
            <div className="mt-2 flex flex-wrap gap-1.5" data-ra-owner={raOwner}>
              {lesson.concepts.map((c) => <span key={c} className="chip">{c}</span>)}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => {
                  if (!steps.explain) {
                    const r = await post(`/api/lessons/${lesson.id}/events`, { type: "explain_viewed" });
                    const xp = (r.data?.result as { xpAwarded?: number } | undefined)?.xpAwarded ?? 0;
                    if (xp > 0) toast(`+${xp} XP — read and understood`, "xp");
                  }
                  selectTab("examples");
                }}
                className="btn-primary"
              >
                {steps.explain ? "Continue to examples" : "I have read this — continue"} <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stage 2: Demonstrate */}
      {tab === "examples" && (
        <div className="space-y-4 fade-up">
          <div className="card p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-accent">Stage 2 · Demonstrate</div>
            <p className="mt-1 text-sm text-muted">
              Work through each example: predict first, run it, then read the line-by-line notes. Run (or study) every example to unlock the full demonstration XP.
            </p>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-xs text-muted">Examples studied: {examplesViewed}/{lesson.examples.length}</span>
            </div>
          </div>
          {lesson.examples.map((ex, i) => (
            <ExampleCard
              key={`${lesson.id}-${i}`}
              lesson={lesson}
              example={ex}
              index={i}
              viewed={Boolean(steps.examples?.[String(i)])}
              onStudied={async (index) => {
                const r = await post(`/api/lessons/${lesson.id}/events`, { type: "example_viewed", index });
                const xp = (r.data?.result as { xpAwarded?: number } | undefined)?.xpAwarded ?? 0;
                if (xp > 0) toast(`+${xp} XP — example studied`, "xp");
                if (r.data?.state) {
                  // no-op: provider already updated state
                }
              }}
            />
          ))}
          <div className="flex justify-end">
            <button type="button" onClick={() => selectTab("guided")} className="btn-primary">Go to guided practice <ArrowRight size={15} /></button>
          </div>
        </div>
      )}

      {/* Stage 3: Guided practice */}
      {tab === "guided" && (
        <div className="space-y-4 fade-up">
          <div className="card p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-accent">Stage 3 · Guided practice</div>
            <p className="mt-1 text-sm text-muted">
              This exercise practises exactly what the examples showed. Use the hints one at a time if you get stuck — you still earn XP, just a little less than solving it cold.
            </p>
          </div>
          <div className="card p-4 sm:p-5">
            <ExercisePanel
              key={`${lesson.id}-guided`}
              storageKey={`pf:ex:${lesson.id}:guided`}
              exercise={lesson.guided}
              solutionTarget={{ scope: "lesson", lessonId: lesson.id, kind: "guided" }}
              title="Guided practice"
              tutorKey={{ lessonId: lesson.id, exerciseKind: "guided", title: "Guided practice" }}
              initialHintsUsed={steps.guided?.hintsUsed ?? 0}
              initialSolutionViewed={steps.guided?.solutionViewed ?? false}
              submit={submitExercise("guided")}
            />
            {guidedSolved && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-success/40 bg-success/10 p-3 text-sm">
                <span>Guided practice solved.</span>
                <button type="button" onClick={() => selectTab("independent")} className="btn-primary text-sm">Next: independent practice <ArrowRight size={14} /></button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Stage 4: Independent practice */}
      {tab === "independent" && (
        <div className="space-y-4 fade-up">
          <div className="card p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-accent">Stage 4 · Independent practice</div>
            <p className="mt-1 text-sm text-muted">
              Now solve a problem on your own. The checks include hidden cases, so make sure your solution works in general — not only for the sample. Solving with no hints earns the most XP.
            </p>
          </div>
          <div className="card p-4 sm:p-5">
            <ExercisePanel
              key={`${lesson.id}-independent`}
              storageKey={`pf:ex:${lesson.id}:independent`}
              exercise={lesson.independent}
              solutionTarget={{ scope: "lesson", lessonId: lesson.id, kind: "independent" }}
              title="Independent practice"
              tutorKey={{ lessonId: lesson.id, exerciseKind: "independent", title: "Independent practice" }}
              initialHintsUsed={steps.independent?.hintsUsed ?? 0}
              initialSolutionViewed={steps.independent?.solutionViewed ?? false}
              submit={submitExercise("independent")}
            />
            {independentSolved && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-success/40 bg-success/10 p-3 text-sm">
                <span>Independent practice solved.</span>
                <button type="button" onClick={() => selectTab("quiz")} className="btn-primary text-sm">Next: knowledge check <ArrowRight size={14} /></button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Stage 5: Knowledge check */}
      {tab === "quiz" && (
        <div className="space-y-4 fade-up">
          <div className="card p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-accent">Stage 5 · Knowledge check</div>
            <p className="mt-1 text-sm text-muted">
              This checks understanding, not memory: pick the right option, predict output, spot bugs, and write short answers. You need 70% to pass. Retakes are always allowed.
            </p>
            {(progress?.bestQuiz ?? 0) > 0 && (
              <div className="mt-2 text-sm">
                Best score so far: <strong>{progress?.bestQuiz}%</strong> {quizPassed ? "— passed. Retake it to aim for 100% and raise mastery." : "— not passed yet. Review the feedback and try again."}
              </div>
            )}
          </div>
          <div className="card p-4 sm:p-5">
            <Quiz
              key={`${lesson.id}-quiz`}
              questions={lesson.quiz}
              onSubmit={async (answers) => {
                const r = await post(`/api/lessons/${lesson.id}/events`, { type: "quiz_result", answers });
                const res = r.data?.result as QuizOutcome;
                if (!r.ok) return { message: r.error, passed: false };
                return res ?? {};
              }}
            />
            {quizPassed && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-success/40 bg-success/10 p-3 text-sm">
                <span>Knowledge check passed.</span>
                <button type="button" onClick={() => selectTab("reinforce")} className="btn-primary text-sm">Next: reinforce and progress <ArrowRight size={14} /></button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Stage 6 & 7: Reinforcement + progression */}
      {tab === "reinforce" && (
        <div className="space-y-4 fade-up">
          <div className="card p-5">
            <div className="text-xs font-semibold uppercase tracking-wide text-accent">Stage 6 · Reinforcement</div>
            <h2 className="mt-1 text-lg font-bold">If this still feels shaky, that is normal</h2>
            <p className="mt-1 text-sm text-muted">Struggling is information, not failure. Here is the same idea explained a different way, broken into smaller pieces, with an easier exercise.</p>
            <div className="mt-3 rounded-xl border border-gold/30 bg-gold/5 p-3 text-sm">
              <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-gold"><Lightbulb size={13} /> Signs you may want reinforcement</div>
              <ul className="list-disc space-y-1 pl-4 text-muted">
                {lesson.remediation.signs.map((s, i) => <li key={i}><RichText text={s} className="[&_p]:inline" /></li>)}
              </ul>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <h3 className="text-sm font-bold">A different way to see it</h3>
                <RichText text={lesson.remediation.explainAgain} className="mt-1 text-sm text-muted" />
              </div>
              <div className="rounded-xl border border-accent2/30 bg-accent2/5 p-3 text-sm">
                <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-accent2">New analogy</div>
                <RichText text={lesson.remediation.analogy} className="text-muted" />
              </div>
              <div>
                <h3 className="text-sm font-bold">Smaller steps</h3>
                <ol className="mt-1 space-y-1.5 text-sm text-muted">
                  {lesson.remediation.steps.map((s, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-surface2 text-[10px] font-bold text-accent">{i + 1}</span>
                      <RichText text={s} className="[&_p]:leading-snug" />
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          <div className="card p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <Wrench size={16} className="text-accent" />
              <h3 className="font-bold">Easier practice — rebuild confidence first</h3>
            </div>
            <p className="mt-1 text-sm text-muted">This version is smaller and not graded. Solve it, then return to the original exercise with fresh eyes.</p>
            <div className="mt-4">
              <ExercisePanel
                key={`${lesson.id}-easier`}
                storageKey={`pf:easier:${lesson.id}`}
                exercise={lesson.remediation.easier}
                solutionTarget={{ scope: "lesson", lessonId: lesson.id, kind: "easier" }}
                title="Easier practice (not graded)"
                tutorKey={{ lessonId: lesson.id, exerciseKind: "easier", title: "Easier practice" }}
                onPassed={() => toast("Easier version solved — now go back to the original exercise.", "success")}
              />
            </div>
          </div>

          <div className="card p-5">
            <div className="text-xs font-semibold uppercase tracking-wide text-accent">Stage 7 · Progression</div>
            <h2 className="mt-1 text-lg font-bold">What you now know — and where it leads</h2>
            <ul className="mt-2 space-y-1.5 text-sm text-muted">
              {lesson.recap.map((r, i) => (
                <li key={i} className="flex gap-2"><Check size={14} className="mt-0.5 shrink-0 text-success" /><RichText text={r} className="[&_p]:leading-snug" /></li>
              ))}
            </ul>
            <div className="mt-4 rounded-xl border border-line bg-surface2/40 p-3 text-sm">
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">How this is used in a real job</div>
              <RichText text={lesson.jobContext} className="text-muted" />
            </div>
            <div className="mt-3 rounded-xl border border-accent/30 bg-accent/5 p-3 text-sm">
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-accent">What comes next and why</div>
              <RichText text={lesson.nextUp} className="text-muted" />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {next ? (
                <Link href={`/learn/${next.id}`} className="btn-primary">Next lesson: {next.title} <ArrowRight size={15} /></Link>
              ) : (
                <Link href="/career" className="btn-primary">Core lessons complete — go to career preparation <ArrowRight size={15} /></Link>
              )}
              <Link href="/review" className="btn-soft">Review schedule</Link>
            </div>
            <p className="mt-3 text-xs text-muted">This lesson returns in your review queue tomorrow (spaced repetition: 1 → 3 → 7 → 16 days) so it stays in long-term memory.</p>
          </div>
        </div>
      )}
    </div>
  );
}
