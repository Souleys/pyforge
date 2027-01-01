"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RefreshCw, ArrowLeft, CalendarClock, CheckCircle2, ArrowRight } from "lucide-react";
import { useApp } from "@/components/app-context";
import { PageLoader, Pill, ProgressBar, dueLabel, EmptyState } from "@/components/ui";
import { scrollPageToTop } from "@/lib/scroll";
import ExercisePanel, { type SubmitOutcome } from "@/components/exercise-panel";
import type { PublicExercise } from "@/lib/public-content";

type RecallView = {
  lessonId: string;
  blanks: { id: string; prompt: string; code: string }[];
  coding: PublicExercise;
};

export default function ReviewPage() {
  const { state, post } = useApp();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [recall, setRecall] = useState<RecallView | null>(null);
  const [blanks, setBlanks] = useState<Record<string, string>>({});
  const [code, setCode] = useState("");
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!activeId) return;
    setRecall(null);
    fetch(`/api/content/recall/${encodeURIComponent(activeId)}`)
      .then((r) => r.json())
      .then((data) => {
        setRecall(data.recall ?? null);
        setCode(data.recall?.coding?.starter ?? "");
      })
      .catch(() => setRecall(null));
  }, [activeId]);

  if (!state) return <PageLoader />;

  const due = state.dueReviews;
  const upcoming = state.reviewSchedule.filter((r) => r.dueAt > Date.now());
  const active = activeId ? state.catalog.lessons.find((l) => l.id === activeId) : null;

  const startReview = (lessonId: string) => {
    setActiveId(lessonId);
    setResultMsg(null);
    setDone(false);
    setBlanks({});
    scrollPageToTop();
  };

  const backToQueue = () => {
    setActiveId(null);
    scrollPageToTop();
  };

  const finish = async (payloadCode: string) => {
    if (!active) return;
    const r = await post(`/api/lessons/${active.id}/review`, { code: payloadCode, blanks });
    const res = r.data?.result as { message?: string; passed?: boolean } | undefined;
    setResultMsg(res?.message ?? r.error ?? "Review recorded.");
    setDone(true);
    scrollPageToTop();
  };

  if (active) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <button type="button" onClick={backToQueue} className="link inline-flex items-center gap-1 text-sm">
          <ArrowLeft size={14} /> Back to review queue
        </button>
        <div className="card p-5">
          <div className="text-xs font-semibold uppercase tracking-wide text-accent">Spaced review</div>
          <h1 className="mt-1 text-xl font-bold">{active.title}</h1>
          <p className="mt-1 text-sm text-muted">
            Recall the idea with a short coding task and a fill-in line. Passing moves the next review further out; missing it brings the lesson back tomorrow.
          </p>
        </div>
        {done ? (
          <div className="card p-6 text-center">
            <CheckCircle2 size={32} className="mx-auto text-success" />
            <h2 className="mt-3 text-lg font-bold">Review finished</h2>
            <p className="mt-1 text-sm text-muted">{resultMsg}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {due.length > 0 && (
                <button type="button" onClick={() => startReview(due[0].lessonId)} className="btn-primary">
                  Next due review: {due[0].title} <ArrowRight size={14} />
                </button>
              )}
              <button type="button" onClick={backToQueue} className="btn-soft">Back to queue</button>
            </div>
          </div>
        ) : !recall ? (
          <PageLoader label="Loading recall task…" />
        ) : (
          <div className="space-y-4">
            {recall.blanks.map((blank) => (
              <div key={blank.id} className="card p-4">
                <div className="text-sm font-medium">{blank.prompt}</div>
                <pre className="mt-2 overflow-x-auto rounded-lg border border-line bg-[#0d1117] p-3 text-xs text-[#e6edf3]">{blank.code}</pre>
                <input
                  className="input mt-3"
                  value={blanks[blank.id] ?? ""}
                  onChange={(e) => setBlanks((prev) => ({ ...prev, [blank.id]: e.target.value }))}
                  placeholder="Type the missing name"
                  aria-label={blank.prompt}
                />
              </div>
            ))}
            <div className="card p-4 sm:p-5">
              <ExercisePanel
                storageKey={`pf:recall:${active.id}`}
                exercise={recall.coding}
                solutionTarget={{ scope: "recall", lessonId: active.id }}
                title="Recall coding task"
                tutorKey={{ lessonId: active.id, title: `Review: ${active.title}` }}
                submit={async (payload): Promise<SubmitOutcome> => {
                  setCode(payload.code);
                  await finish(payload.code);
                  return { message: "Review submitted.", passed: true };
                }}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Spaced review</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Reviews now ask you to recall the skill with a short coding task, not the same quiz you already passed. Missed questions and failed exercises also come back here.
        </p>
      </div>

      {state.dueMistakes.length > 0 && (
        <section className="card p-5">
          <h2 className="font-semibold">Mistakes to revisit</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {state.dueMistakes.map((m) => (
              <li key={m.id} className="rounded-xl border border-line bg-surface2/50 p-3">
                <div className="font-medium">{m.prompt}</div>
                <Link href={`/learn/${m.lessonId}`} className="link text-xs">Open lesson</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-semibold"><RefreshCw size={16} className="text-accent" /> Due now</h2>
          <Pill tone={due.length ? "accent" : "muted"}>{due.length} due</Pill>
        </div>
        {due.length === 0 ? (
          <div className="mt-3">
            <EmptyState title="Nothing due right now">
              {state.reviewSchedule.length === 0 ? (
                <>Complete a lesson and it will be scheduled for review. <Link href="/learn" className="link">Go to the progression map</Link>.</>
              ) : (
                <>Your next review is scheduled below. Keep learning in the meantime — <Link href={state.nextLesson ? `/learn/${state.nextLesson.id}` : "/learn"} className="link">continue your next lesson</Link>.</>
              )}
            </EmptyState>
          </div>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {due.map((r) => {
              const lesson = state.catalog.lessons.find((l) => l.id === r.lessonId);
              const mastery = state.lessons[r.lessonId]?.mastery ?? 0;
              return (
                <div key={r.lessonId} className="rounded-xl border border-line bg-surface2/50 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{r.title}</span>
                    <Pill tone="gold">{dueLabel(r.dueAt)}</Pill>
                  </div>
                  <p className="mt-1 text-xs text-muted">Level {lesson?.level} · {r.reps} review{r.reps === 1 ? "" : "s"} done · current interval {r.intervalDays} day{r.intervalDays === 1 ? "" : "s"}</p>
                  <ProgressBar value={mastery} className="mt-2" tone="accent" />
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => startReview(r.lessonId)} className="btn-primary text-sm">Start review</button>
                    <Link href={`/learn/${r.lessonId}`} className="btn-ghost text-sm">Revisit lesson</Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="card p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-semibold"><CalendarClock size={16} className="text-accent2" /> Upcoming reviews</h2>
          <Link href="/learn" className="link text-xs">Progression map</Link>
        </div>
        {upcoming.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No upcoming reviews scheduled yet.</p>
        ) : (
          <div className="mt-3 divide-y divide-line">
            {upcoming.map((r) => (
              <div key={r.lessonId} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <div>
                  <span className="font-medium">{r.title}</span>
                  <span className="ml-2 text-xs text-muted">every ~{r.intervalDays} day{r.intervalDays === 1 ? "" : "s"} · {r.reps} rep{r.reps === 1 ? "" : "s"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Pill tone="muted">{dueLabel(r.dueAt)}</Pill>
                  <Link href={`/learn/${r.lessonId}`} className="link text-xs">Open</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
