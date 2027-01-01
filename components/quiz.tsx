"use client";

import { useId, useState } from "react";
import { CheckCircle2, XCircle, HelpCircle, RotateCcw } from "lucide-react";
import type { PublicQuizQuestion } from "@/lib/public-content";
import { RichText, Pill } from "./ui";
import ReadAloudButton, { ReadAloudNote } from "./read-aloud";
import { ReadAlongPlain, ReadAlongRichText } from "./read-along-text";
import { quizQuestionRaScript } from "@/lib/readalong";

export type QuizGradeItem = {
  id: string;
  correct: boolean;
  explain: string;
  accepted?: string[];
  answer?: number;
};

export type QuizOutcome = {
  message?: string;
  passed?: boolean;
  xpAwarded?: number;
  lessonCompleted?: boolean;
  grade?: { items?: QuizGradeItem[]; score?: number; total?: number };
} | null | undefined;

type Props = {
  questions: PublicQuizQuestion[];
  title?: string;
  submitLabel?: string;
  allowRetry?: boolean;
  onSubmit: (answers: Record<string, string>) => Promise<QuizOutcome>;
  onPassed?: (outcome: QuizOutcome) => void;
};

const TYPE_LABEL: Record<PublicQuizQuestion["type"], string> = {
  mcq: "Multiple choice",
  predict: "Predict the output",
  bug: "Find the bug",
  short: "Short answer",
};

export default function Quiz({ questions, title = "Knowledge check", submitLabel = "Submit answers", allowRetry = true, onSubmit, onPassed }: Props) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [graded, setGraded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<QuizOutcome>(null);
  const [items, setItems] = useState<QuizGradeItem[]>([]);
  const uid = useId();

  const total = questions.length;
  const score = items.filter((i) => i.correct).length;

  const setAnswer = (id: string, value: string) => {
    if (graded) return;
    setAnswers((prev) => ({ ...prev, [id]: value }));
    setError(null);
  };

  const submit = async () => {
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const a = (answers[q.id] ?? "").trim();
      if (!a) {
        setError(`Please answer question ${i + 1} before submitting.`);
        return;
      }
    }
    setBusy(true);
    try {
      const res = await onSubmit(answers);
      const gradedItems = res?.grade?.items ?? [];
      setItems(gradedItems);
      setGraded(true);
      setOutcome(res ?? null);
      const s = gradedItems.filter((i) => i.correct).length;
      if (res && s / Math.max(1, questions.length) >= 0.7) onPassed?.(res);
    } catch {
      setOutcome({ message: "Your answers could not be graded. Check your connection and submit again." });
    } finally {
      setBusy(false);
    }
  };

  const retry = () => {
    setGraded(false);
    setAnswers({});
    setItems([]);
    setOutcome(null);
    setError(null);
  };

  const pct = total ? Math.round((score / total) * 100) : 0;
  const passed = pct >= 70;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold">{title}</h3>
        <div className="flex flex-wrap items-center gap-2">
          <ReadAloudNote />
          <span className="text-xs text-muted">{total} question{total === 1 ? "" : "s"} · need 70% to pass</span>
        </div>
      </div>

      {questions.map((q, qi) => {
        const r = items.find((item) => item.id === q.id);
        const value = answers[q.id] ?? "";
        const raOwner = `${uid}:${qi}:${q.id}`;
        const raScript = quizQuestionRaScript(
          {
            ...q,
            options: q.options ?? [],
            answer: 0,
            accepted: [],
            explain: "",
          } as never,
          qi
        );
        return (
          <div key={q.id} className={`border-b border-line/80 py-4 last:border-b-0 ${graded && r ? (r.correct ? "text-fg" : "") : ""}`}>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <Pill tone="muted">{TYPE_LABEL[q.type]}</Pill>
              <div className="flex items-center gap-2">
                <ReadAloudButton id={`${uid}:${qi}:${q.id}`} script={raScript} what={`question ${qi + 1}`} />
                {graded && r && (
                  <span className={`flex items-center gap-1 text-xs font-semibold ${r.correct ? "text-success" : "text-danger"}`}>
                    {r.correct ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                    {r.correct ? "Correct" : "Not yet"}
                  </span>
                )}
              </div>
            </div>
            <div className="mb-1 text-xs text-muted">Question {qi + 1}</div>
            <ReadAlongRichText text={q.prompt} owner={raOwner} className="text-sm font-medium text-fg" />
            {q.code && (
              <pre className="mt-2 overflow-x-auto rounded-lg border border-line bg-[#0d1117] p-3 text-xs text-[#e6edf3]">
                <code>{q.code}</code>
              </pre>
            )}

            {q.type === "mcq" || q.type === "predict" || q.type === "bug" ? (
              <div className="mt-3 space-y-2">
                {(q.options ?? []).map((opt, oi) => {
                  const selected = value === String(oi);
                  const isAnswer = r?.answer === oi;
                  const cls = graded
                    ? isAnswer
                      ? "border-success/60 bg-success/10"
                      : selected
                        ? "border-danger/60 bg-danger/10"
                        : "border-line bg-surface"
                    : selected
                      ? "border-accent bg-accent/10"
                      : "border-line bg-surface hover:border-accent/50";
                  return (
                    <label key={oi} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition ${cls} ${graded ? "cursor-default" : ""}`}>
                      <input
                        type="radio"
                        name={`q-${q.id}`}
                        className="mt-1 accent-[var(--accent)]"
                        checked={selected}
                        disabled={graded}
                        onChange={() => setAnswer(q.id, String(oi))}
                      />
                      <span className="font-mono text-[13px]"><ReadAlongPlain text={opt} owner={raOwner} /></span>
                    </label>
                  );
                })}
              </div>
            ) : (
              <input
                className="input mt-3 w-full text-sm"
                value={value}
                disabled={graded}
                onChange={(e) => setAnswer(q.id, e.target.value)}
                placeholder="Type your answer"
                aria-label={`Answer to question ${qi + 1}`}
              />
            )}

            {graded && r && (
              <div className="mt-3 space-y-2 rounded-xl border border-line bg-surface p-3 text-sm">
                <div>
                  <span className="font-semibold">Why: </span>
                  <RichText text={r.explain} className="inline-block align-top [&>p]:inline" />
                </div>
                {!r.correct && q.type === "short" && r.accepted && (
                  <div className="text-xs text-muted">
                    Accepted answers include: {r.accepted.slice(0, 3).map((a) => `"${a}"`).join(", ")}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      {error && <div className="rounded-xl border border-gold/40 bg-gold/5 p-3 text-sm">{error}</div>}

      {!graded ? (
        <button type="button" onClick={submit} disabled={busy} className="btn-primary">
          {busy ? "Checking…" : submitLabel}
        </button>
      ) : (
        <div className={`rounded-xl border p-4 ${passed ? "border-success/50 bg-success/10" : "border-gold/50 bg-gold/5"}`} role="status">
          <div className="flex flex-wrap items-center gap-3">
            {passed ? <CheckCircle2 size={20} className="text-success" /> : <HelpCircle size={20} className="text-gold" />}
            <div className="text-base font-semibold">
              Score: {score}/{total} ({pct}%) — {passed ? "passed" : "not passed yet"}
            </div>
          </div>
          {outcome?.message && <RichText text={outcome.message} className="mt-2 text-sm" />}
          {!passed && (
            <p className="mt-2 text-sm text-muted">
              This is feedback, not a failure. Read the explanations above, revisit the lesson&apos;s Explain tab if needed, then try again.
            </p>
          )}
          {outcome?.xpAwarded ? <div className="mt-2 text-sm font-medium text-gold">+{outcome.xpAwarded} XP</div> : null}
          {allowRetry && (
            <button type="button" onClick={retry} className="btn-soft mt-3 text-sm">
              <RotateCcw size={14} /> Try again
            </button>
          )}
        </div>
      )}
    </div>
  );
}
