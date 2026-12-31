"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Mic, Send, AlertTriangle, RotateCcw } from "lucide-react";
import { useApp } from "@/components/app-context";
import { PageLoader, Pill, ProgressBar, RichText } from "@/components/ui";
import type { InterviewView } from "@/lib/interviews";
import { scrollPageToTop } from "@/lib/scroll";

const CATEGORY_LABEL: Record<string, string> = {
  python: "Python knowledge",
  "code-reading": "Reading code aloud",
  debugging: "Debugging",
  project: "Project presentation",
  behavioral: "Behavioural",
};

export default function InterviewPage() {
  const params = useParams<{ id: string }>();
  const id = String(params.id ?? "");
  const { state, post, toast } = useApp();
  const [interview, setInterview] = useState<InterviewView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [openModel, setOpenModel] = useState<Record<string, boolean>>({});

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/interviews/${id}`, { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(String(data.error ?? "Interview not found."));
      setInterview(data.interview as InterviewView);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the interview.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <PageLoader label="Loading interview…" />;
  if (error || !interview) {
    return (
      <div className="card p-8 text-center">
        <h1 className="text-lg font-semibold">Interview not available</h1>
        <p className="mt-2 text-sm text-muted">{error ?? "Interview not found."}</p>
        <Link href="/career" className="btn-primary mt-4">Back to career centre</Link>
      </div>
    );
  }

  const completed = interview.status === "completed";
  const idx = interview.answers.length;
  const total = interview.questions.length;
  const q = interview.questions[Math.min(idx, total - 1)];

  const submitAnswer = async (finish: boolean) => {
    if (busy) return;
    const text = answer.trim();
    if (text.length < 3) {
      toast("Write an answer before continuing. Even a short outline is fine.", "error");
      return;
    }
    setBusy(true);
    const r = await post(`/api/interviews/${id}`, { action: "answer", answer: text });
    if (!r.ok) {
      setBusy(false);
      toast(r.error ?? "Could not save the answer.", "error");
      return;
    }
    setInterview(r.data.interview as InterviewView);
    setAnswer("");
    if (finish) {
      const f = await post(`/api/interviews/${id}`, { action: "finish" });
      setBusy(false);
      if (!f.ok) {
        toast(f.error ?? "Could not finish the interview.", "error");
        return;
      }
      setInterview(f.data.interview as InterviewView);
      scrollPageToTop();
      const xp = Number(f.data.xpAwarded ?? 0);
      toast(xp > 0 ? `Interview complete — +${xp} XP` : "Interview complete.", "xp");
    } else {
      setBusy(false);
      scrollPageToTop();
    }
  };

  if (completed) {
    const fb = interview.feedback;
    return (
      <div className="mx-auto max-w-4xl space-y-5">
        <Link href="/career" className="link inline-flex items-center gap-1 text-sm"><ArrowLeft size={14} /> Career centre</Link>
        <header className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-accent2">Mock interview result</div>
              <h1 className="mt-1 text-2xl font-bold">{interview.role}</h1>
              <div className="mt-1 text-xs text-muted">
                Completed {interview.completedAt ? new Date(interview.completedAt).toLocaleString() : ""} ·{" "}
                {fb?.mode === "ai" ? "Scored by AI interviewer" : "Scored by deterministic rubric (guided mode)"}
              </div>
            </div>
            <div className="text-center">
              <div className={`text-4xl font-extrabold ${interview.score >= 80 ? "text-success" : interview.score >= 60 ? "text-gold" : "text-accent"}`}>{interview.score}<span className="text-lg font-medium text-muted">/100</span></div>
              <Pill tone={interview.score >= 80 ? "success" : interview.score >= 60 ? "gold" : "muted"} className="mt-1">
                {interview.score >= 80 ? "Strong signal" : interview.score >= 60 ? "Solid foundation" : "Needs practice"}
              </Pill>
            </div>
          </div>
          {fb?.aiNotice && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-gold/40 bg-gold/5 p-3 text-xs text-muted">
              <AlertTriangle size={14} className="mt-0.5 shrink-0 text-gold" /> {fb.aiNotice}
            </div>
          )}
          {fb && (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-success/30 bg-success/5 p-3">
                <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-success">What went well</div>
                <ul className="space-y-1 text-sm text-muted">
                  {fb.strengths.map((s, i) => <li key={i}>• {s}</li>)}
                </ul>
              </div>
              <div className="rounded-xl border border-gold/30 bg-gold/5 p-3">
                <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-gold">What to improve</div>
                <ul className="space-y-1 text-sm text-muted">
                  {fb.improvements.map((s, i) => <li key={i}>• {s}</li>)}
                </ul>
              </div>
            </div>
          )}
        </header>

        {fb?.items.map((item, i) => (
          <section key={item.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-muted">Question {i + 1} · {CATEGORY_LABEL[item.category] ?? item.category}</div>
                <h2 className="mt-1 text-base font-semibold">{item.question}</h2>
              </div>
              <span className={`rounded-lg px-2.5 py-1 text-sm font-bold ${item.score >= 80 ? "bg-success/15 text-success" : item.score >= 60 ? "bg-gold/15 text-gold" : "bg-danger/15 text-danger"}`}>{item.score}/100</span>
            </div>
            {interview.questions[i]?.code && (
              <pre className="mt-2 overflow-x-auto rounded-lg border border-line bg-[#0d1117] p-3 text-xs text-[#e6edf3]"><code>{interview.questions[i].code}</code></pre>
            )}
            <div className="mt-3 rounded-xl border border-line bg-surface2/40 p-3 text-sm">
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Your answer</div>
              <div className="whitespace-pre-wrap text-sm">{item.answer}</div>
            </div>
            <div className="mt-3 rounded-xl border border-line bg-surface2/40 p-3 text-sm">
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-accent">Feedback</div>
              <RichText text={item.feedback} className="text-sm text-muted" preserveEscapes />
              {item.matched.length > 0 && <div className="mt-2 text-xs text-success">Covered: {item.matched.join(" · ")}</div>}
              {item.missed.length > 0 && <div className="mt-1 text-xs text-gold">Missing: {item.missed.join(" · ")}</div>}
            </div>
            <div className="mt-3">
              <button type="button" onClick={() => setOpenModel((p) => ({ ...p, [item.id]: !p[item.id] }))} className="btn-soft text-xs">
                {openModel[item.id] ? "Hide model answer" : "Show model answer"}
              </button>
              {openModel[item.id] && (
                <div className="mt-2 rounded-xl border border-accent/30 bg-accent/5 p-3 text-sm">
                  <RichText text={item.modelAnswer} className="text-muted" />
                </div>
              )}
            </div>
          </section>
        ))}

        <div className="card p-5">
          <h2 className="font-bold">Next steps</h2>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Link href="/career" className="btn-primary"><RotateCcw size={15} /> Another interview / career centre</Link>
            <Link href="/projects" className="btn-soft">Strengthen your portfolio</Link>
            {state?.nextLesson && <Link href={`/learn/${state.nextLesson.id}`} className="btn-ghost">Next lesson</Link>}
          </div>
          <p className="mt-3 text-xs text-muted">Tip: write each answer as <em>point → reason → concrete example</em>. Rehearse speaking the model answers aloud until they sound like your own words.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/career" className="link inline-flex items-center gap-1 text-sm"><ArrowLeft size={14} /> Career centre</Link>
        <span className="text-xs text-muted">Question {Math.min(idx + 1, total)} of {total}</span>
      </div>

      <header className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-accent2">Mock interview · {interview.role}</div>
            <h1 className="mt-1 text-xl font-bold">Answer like you would in a real interview</h1>
          </div>
          <Pill tone={interview.mode === "ai" ? "accent" : "gold"}><Mic size={11} /> {interview.mode === "ai" ? "AI interviewer" : "Guided mode"}</Pill>
        </div>
        <p className="mt-2 text-sm text-muted">
          {interview.mode === "ai"
            ? "An AI interviewer scores each answer against the key points and writes specific feedback."
            : "No AI key is configured, so each answer is scored by a transparent rubric (key-point coverage, depth, structure) and you get model answers at the end. Add your own key in Profile → AI provider key for AI scoring."}{" "}
          Aim for 3–6 sentences: state your point, explain why, give a short example.
        </p>
        <ProgressBar value={(idx / total) * 100} className="mt-3" tone="accent2" />
        {idx > 0 && interview.answers[idx - 1] && (
          <div className="mt-3 rounded-xl border border-line bg-surface2/40 p-3 text-xs text-muted">
            <span className="font-semibold text-fg">Previous answer saved.</span> {interview.answers[idx - 1].slice(0, 180)}{interview.answers[idx - 1].length > 180 ? "…" : ""}
          </div>
        )}
      </header>

      {q && (
        <section className="card p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone="muted">{CATEGORY_LABEL[q.category] ?? q.category}</Pill>
            <span className="text-xs text-muted">Question {idx + 1}</span>
          </div>
          <h2 className="mt-2 text-lg font-semibold"><RichText text={q.question} /></h2>
          {q.code && (
            <pre className="mt-3 overflow-x-auto rounded-xl border border-line bg-[#0d1117] p-3 text-xs text-[#e6edf3]"><code>{q.code}</code></pre>
          )}
          <label className="label mt-4" htmlFor="answer">Your answer</label>
          <textarea
            id="answer"
            className="input min-h-[170px] text-sm leading-relaxed"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Write your answer as if you were speaking to an interviewer…"
            disabled={busy}
          />
          <div className="mt-1 text-right text-[11px] text-muted">{answer.trim().split(/\s+/).filter(Boolean).length} words</div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {idx < total - 1 ? (
              <button type="button" onClick={() => submitAnswer(false)} disabled={busy} className="btn-primary">
                <Send size={15} /> {busy ? "Saving…" : "Save answer & next question"}
              </button>
            ) : (
              <button type="button" onClick={() => submitAnswer(true)} disabled={busy} className="btn-primary">
                <CheckCircle2 size={15} /> {busy ? "Scoring your interview…" : "Submit final answer & finish interview"}
              </button>
            )}
            <span className="text-xs text-muted">Answers are saved to your account as you go.</span>
          </div>
        </section>
      )}
    </div>
  );
}
