"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Lock, Swords, Timer, Trophy, RotateCcw, ArrowRight, CheckCircle2 } from "lucide-react";
import { useApp } from "@/components/app-context";
import { PageLoader, Pill, ProgressBar, RichText } from "@/components/ui";
import Quiz, { type QuizOutcome } from "@/components/quiz";
import type { PublicExercise, PublicQuizQuestion } from "@/lib/public-content";
import ExercisePanel, { type SubmitOutcome, type SubmitPayload } from "@/components/exercise-panel";
import { scrollPageToTop } from "@/lib/scroll";

type Phase = "intro" | "active" | "done";

export default function BossPage() {
  const params = useParams<{ id: string }>();
  const bossId = String(params.id ?? "");
  const { state, post, toast } = useApp();
  const [boss, setBoss] = useState<{
    id: string;
    level: number;
    title: string;
    description: string;
    timeLimitMinutes: number;
    flavour: string;
    xp: number;
    passPercent: number;
    requires: string[];
    quiz: PublicQuizQuestion[];
    challenge: PublicExercise;
  } | null>(null);

  const [phase, setPhase] = useState<Phase>("intro");
  const [stage, setStage] = useState<"quiz" | "challenge">("quiz");
  const [quizResult, setQuizResult] = useState<{ score: number; total: number; answers: Record<string, string> } | null>(null);
  const [challengePassed, setChallengePassed] = useState(false);
  const [challengeCode, setChallengeCode] = useState("");
  const [timeLeft, setTimeLeft] = useState(15 * 60);
  const [outcome, setOutcome] = useState<{ passed: boolean; message: string; xp: number } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const submittedRef = useRef(false);
  const questions = boss?.quiz ?? [];

  useEffect(() => {
    fetch(`/api/content/boss/${encodeURIComponent(bossId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.boss) {
          setBoss(data.boss);
          setTimeLeft((data.boss.timeLimitMinutes ?? 15) * 60);
        }
      })
      .catch(() => setBoss(null));
  }, [bossId]);

  const submitAttempt = useCallback(
    async (auto: boolean, latestQuiz?: { score: number; total: number; answers: Record<string, string> } | null) => {
      if (!boss || submittedRef.current) return;
      submittedRef.current = true;
      setSubmitting(true);
      const q = latestQuiz ?? quizResult;
      const r = await post(`/api/bosses/${boss.id}`, {
        answers: q?.answers ?? {},
        code: challengeCode,
      });
      setSubmitting(false);
      const res = r.data?.result as { passed?: boolean; message?: string; xp?: number } | undefined;
      if (!r.ok) {
        submittedRef.current = false;
        toast(r.error ?? "Could not submit the boss attempt.", "error");
        return;
      }
      const passed = Boolean(res?.passed);
      setOutcome({ passed, message: res?.message ?? "", xp: res?.xp ?? 0 });
      setPhase("done");
      scrollPageToTop();
      if (passed) toast(res?.message ?? "Boss defeated!", "xp");
      if (auto && !passed) toast("Time is up — attempt submitted.", "info");
    },
    [boss, challengeCode, post, quizResult, toast]
  );

  // Countdown while the attempt is active.
  useEffect(() => {
    if (phase !== "active") return;
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(id);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === "active" && timeLeft === 0) {
      submitAttempt(true);
    }
  }, [phase, timeLeft, submitAttempt]);

  if (!state || !boss) return <PageLoader />;
  if (!boss) {
    return (
      <div className="card p-8 text-center">
        <h1 className="text-lg font-semibold">Boss not found</h1>
        <Link href="/quests" className="btn-primary mt-4">Back to quests</Link>
      </div>
    );
  }

  const missing = boss.requires.filter((r) => !state.lessons[r]?.completed);
  const alreadyPassed = Boolean(state.levels.find((l) => l.id === boss.level)?.bossPassed);
  const mm = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const ss = String(timeLeft % 60).padStart(2, "0");

  const retry = () => {
    submittedRef.current = false;
    setPhase("intro");
    setStage("quiz");
    setQuizResult(null);
    setChallengePassed(false);
    setOutcome(null);
    setTimeLeft(boss.timeLimitMinutes * 60);
    setRunKey((k) => k + 1);
    scrollPageToTop();
  };

  if (missing.length > 0) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Link href="/quests" className="link inline-flex items-center gap-1 text-sm"><ArrowLeft size={14} /> Quests</Link>
        <div className="card p-8 text-center">
          <Lock size={28} className="mx-auto text-muted" />
          <h1 className="mt-3 text-xl font-bold">{boss.title} is locked</h1>
          <p className="mt-2 text-sm text-muted">A boss tests the whole level together. Complete every lesson first:</p>
          <div className="mt-4 space-y-2">
            {missing.map((m) => (
              <Link key={m} href={`/learn/${m}`} className="btn-soft mx-auto flex w-full max-w-sm justify-between text-sm">
                <span>{state.catalog.lessons.find((l) => l.id === m)?.title ?? m}</span>
                <ArrowRight size={15} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/quests" className="link inline-flex items-center gap-1 text-sm"><ArrowLeft size={14} /> Quests</Link>
        {alreadyPassed && <Pill tone="gold"><Trophy size={11} /> Already defeated — rematch</Pill>}
      </div>

      <header className="card p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold/15 text-sm font-bold text-gold">{boss.level}</span>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-gold">Level {boss.level} boss assessment</div>
            <h1 className="text-xl font-bold">{boss.title}</h1>
          </div>
          {phase === "active" && (
            <span className={`ml-auto flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-sm font-semibold ${timeLeft < 120 ? "border-danger/50 bg-danger/10 text-danger" : "border-line bg-surface2 text-fg"}`}>
              <Timer size={15} /> {mm}:{ss}
            </span>
          )}
        </div>
        <p className="mt-2 text-sm text-muted">{boss.description}</p>
        <p className="mt-1 text-xs italic text-muted">{boss.flavour}</p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <Pill tone="muted">{boss.quiz.length} mixed questions · need {boss.passPercent}%</Pill>
          <Pill tone="muted">+ 1 coding challenge</Pill>
          <Pill tone="gold">+{boss.xp} XP</Pill>
          <Pill tone="muted">{boss.timeLimitMinutes} minute limit</Pill>
        </div>
      </header>

      {phase === "intro" && (
        <div className="card p-5">
          <h2 className="font-semibold">How the boss works</h2>
          <ol className="mt-3 space-y-2 text-sm text-muted">
            <li><strong className="text-fg">1. Mixed quiz.</strong> Questions come from every lesson in Level {boss.level}, in a different order than the lessons. You cannot go back once you submit the quiz.</li>
            <li><strong className="text-fg">2. Coding challenge.</strong> One problem that needs the level&apos;s ideas together. You can run and check it as often as you like inside the timer.</li>
            <li><strong className="text-fg">3. Submit.</strong> You pass when the quiz reaches {boss.passPercent}% <em>and</em> the coding challenge passes all checks. Retries are unlimited.</li>
            <li><strong className="text-fg">Time limit.</strong> {boss.timeLimitMinutes} minutes for the whole attempt. When time runs out, the attempt is submitted automatically.</li>
          </ol>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => { setPhase("active"); scrollPageToTop(); }} className="btn-gold">
              <Swords size={16} /> Start boss attempt
            </button>
            <Link href={`/learn`} className="btn-ghost">Review lessons first</Link>
          </div>
        </div>
      )}

      {phase === "active" && (
        <>
          <div className="flex gap-2">
            <button type="button" onClick={() => { setStage("quiz"); scrollPageToTop(); }} className={`flex-1 rounded-xl border px-3 py-2 text-sm font-semibold ${stage === "quiz" ? "border-gold bg-gold/10 text-gold" : "border-line bg-surface text-muted"}`}>
              1 · Mixed quiz {quizResult ? <CheckCircle2 size={14} className="ml-1 inline text-success" /> : null}
            </button>
            <button type="button" onClick={() => { if (quizResult) { setStage("challenge"); scrollPageToTop(); } }} disabled={!quizResult} className={`flex-1 rounded-xl border px-3 py-2 text-sm font-semibold disabled:opacity-50 ${stage === "challenge" ? "border-gold bg-gold/10 text-gold" : "border-line bg-surface text-muted"}`}>
              2 · Coding challenge {challengePassed ? <CheckCircle2 size={14} className="ml-1 inline text-success" /> : null}
            </button>
          </div>

          {stage === "quiz" && (
            <div className="card p-4 sm:p-5">
              <Quiz
                key={`boss-quiz-${boss.id}-${runKey}`}
                questions={questions}
                title={`${boss.title} — mixed quiz`}
                submitLabel="Submit quiz and continue"
                allowRetry={false}
                onSubmit={async (answers): Promise<QuizOutcome> => {
                  const graded = await fetch("/api/grade-quiz", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ bossId: boss.id, answers }),
                  });
                  const data = await graded.json().catch(() => ({}));
                  const score = Number(data.grade?.score ?? 0);
                  const total = Number(data.grade?.total ?? questions.length);
                  setQuizResult({ score, total, answers });
                  setStage("challenge");
                  scrollPageToTop();
                  return { message: "Quiz graded. Continue to the coding challenge.", passed: score / Math.max(1, total) >= boss.passPercent / 100, grade: data.grade };
                }}
              />
            </div>
          )}

          {stage === "challenge" && (
            <div className="card p-4 sm:p-5">
              <ExercisePanel
                key={`boss-challenge-${boss.id}-${runKey}`}
                storageKey={`pf:boss:${boss.id}`}
                exercise={boss.challenge}
                solutionTarget={{ scope: "boss", bossId: boss.id }}
                title="Boss coding challenge"
                tutorKey={{ bossId: boss.id, title: `${boss.title} challenge` }}
                submit={async (payload: SubmitPayload): Promise<SubmitOutcome> => {
                  setChallengeCode(payload.code);
                  const graded = await fetch("/api/grade", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ target: { scope: "boss", bossId: boss.id }, code: payload.code, official: true }),
                  });
                  const data = await graded.json().catch(() => ({}));
                  const passed = Boolean(data.ok);
                  setChallengePassed(passed);
                  return {
                    passed,
                    grade: data,
                    message: passed
                      ? "Coding challenge passed! Now submit your boss attempt below."
                      : "Not solved yet — keep working. Your quiz result is saved for this attempt.",
                  };
                }}
              />
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold/40 bg-gold/5 p-4">
                <div className="text-sm">
                  <div className="font-semibold">Ready to submit?</div>
                  <div className="text-xs text-muted">
                    Quiz: {quizResult ? `${quizResult.score}/${quizResult.total} (${Math.round((quizResult.score / quizResult.total) * 100)}%)` : "not submitted"} · Challenge: {challengePassed ? "passed" : "not passed yet"}
                  </div>
                </div>
                <button type="button" onClick={() => submitAttempt(false)} disabled={submitting} className="btn-gold">
                  {submitting ? "Submitting…" : "Submit boss attempt"}
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {phase === "done" && outcome && (
        <div className={`card p-6 text-center ${outcome.passed ? "border-gold/50" : ""}`}>
          {outcome.passed ? <Trophy size={36} className="mx-auto text-gold" /> : <Swords size={36} className="mx-auto text-muted" />}
          <h2 className="mt-3 text-xl font-bold">{outcome.passed ? "Boss defeated!" : "Not defeated this time"}</h2>
          <div className="mt-2 text-sm text-muted">
            {quizResult && <span>Quiz: {quizResult.score}/{quizResult.total} ({Math.round((quizResult.score / quizResult.total) * 100)}%) · </span>}
            <span>Challenge: {challengePassed ? "passed" : "not passed"}</span>
          </div>
          <RichText text={outcome.message} className="mx-auto mt-3 max-w-lg text-sm" />
          {outcome.xp > 0 && <div className="mt-2 font-semibold text-gold">+{outcome.xp} XP</div>}
          {!outcome.passed && (
            <div className="mx-auto mt-4 max-w-lg rounded-xl border border-line bg-surface2/50 p-3 text-left text-sm text-muted">
              <strong className="text-fg">What to do next:</strong> the quiz explanations above show which concepts were missed; each coding check message shows what the challenge expected. Revisit those lessons&apos; Explain or Reinforce tabs, then come back. Boss attempts cost nothing to retry.
            </div>
          )}
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={retry} className={outcome.passed ? "btn-soft" : "btn-gold"}>
              <RotateCcw size={15} /> {outcome.passed ? "Rematch" : "Try again"}
            </button>
            <Link href="/quests" className="btn-ghost">All quests</Link>
            {outcome.passed && state.nextLesson && (
              <Link href={`/learn/${state.nextLesson.id}`} className="btn-primary">Continue: {state.nextLesson.title}</Link>
            )}
          </div>
        </div>
      )}

      {phase === "active" && (
        <div className="text-center text-xs text-muted">
          <ProgressBar value={((boss.timeLimitMinutes * 60 - timeLeft) / (boss.timeLimitMinutes * 60)) * 100} tone={timeLeft < 120 ? "danger" : "gold"} className="mx-auto max-w-sm" />
          <p className="mt-1.5">Time used. The attempt submits automatically at 00:00.</p>
        </div>
      )}
    </div>
  );
}
