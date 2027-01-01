"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Briefcase, FileCheck2, Mic, Play, Award, TrendingUp, ArrowRight, CheckCircle2, AlertTriangle } from "lucide-react";
import { useApp } from "@/components/app-context";
import { PageLoader, Pill, ProgressBar, RichText, timeAgo } from "@/components/ui";
import { INTERVIEW_ROLES } from "@/lib/curriculum/interviews";

export default function CareerPage() {
  const { state, post, toast } = useApp();
  const router = useRouter();
  const [role, setRole] = useState<string>(INTERVIEW_ROLES[0]);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [starting, setStarting] = useState(false);
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/interviews")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data) setAiConfigured(Boolean(data.aiConfigured));
      })
      .catch(() => {
        // ignore
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!state) return <PageLoader />;
  const career = state.career;

  const startInterview = async () => {
    if (starting) return;
    setStarting(true);
    const r = await post("/api/interviews", { role });
    setStarting(false);
    const interview = r.data?.interview as { id?: string } | undefined;
    if (!r.ok || !interview?.id) {
      toast(r.error ?? "Could not start the interview.", "error");
      return;
    }
    router.push(`/career/interview/${interview.id}`);
  };

  const generateReport = async () => {
    if (reporting) return;
    setReporting(true);
    const r = await post("/api/career/report");
    setReporting(false);
    if (!r.ok) {
      toast(r.error ?? "Could not generate the report.", "error");
      return;
    }
    toast("Career-readiness report generated and saved.", "success");
  };

  const level12 = state?.catalog.lessons.filter((l) => l.level === 12) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Career preparation</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">
          This page measures demonstrated evidence — what you have solved, built, tested, and explained — not how many lessons you clicked. Use it to find gaps, practise interviews, and decide which roles fit you now.
        </p>
      </div>

      {/* Readiness overview */}
      <section className="card p-5 sm:p-6">
        <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-surface2/50 p-5 text-center">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted">Readiness score</div>
            <div className="mt-1 text-5xl font-extrabold">{career.readiness}<span className="text-xl font-medium text-muted">/100</span></div>
            <Pill tone={career.readiness >= 60 ? "success" : career.readiness >= 35 ? "gold" : "muted"} className="mt-2">{career.tier}</Pill>
            <div className="mt-3 w-full">
              <ProgressBar value={career.readiness} tone={career.readiness >= 60 ? "success" : "accent"} />
            </div>
            <p className="mt-2 text-[11px] text-muted">Weighted from 7 evidence components below.</p>
          </div>
          <div>
            <RichText text={career.summary} className="text-sm text-fg/90" />
            <div className="mt-3 rounded-xl border border-gold/30 bg-gold/5 p-3 text-xs text-muted">
              <strong className="text-fg">Honesty rule:</strong> finishing lessons never makes you &ldquo;job-ready&rdquo; on this platform. The final rank and high readiness require projects with evaluations, boss assessments, clean independent solves, and mock interviews.
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              <div className="rounded-xl border border-line bg-surface2/40 p-3">
                <div className="text-[11px] text-muted">Interview readiness</div>
                <div className="text-lg font-bold">{career.interviewReadiness}%</div>
                <div className="text-[11px] text-muted">{career.interviewsCompleted} completed · best {career.bestInterviewScore}</div>
              </div>
              <div className="rounded-xl border border-line bg-surface2/40 p-3">
                <div className="text-[11px] text-muted">Clean independent solves</div>
                <div className="text-lg font-bold">{career.evidenceCount.independentSolved}</div>
                <div className="text-[11px] text-muted">target 20 · without solutions, ≤1 hint</div>
              </div>
              <div className="rounded-xl border border-line bg-surface2/40 p-3">
                <div className="text-[11px] text-muted">Capstones completed</div>
                <div className="text-lg font-bold">{career.evidenceCount.capstonesCompleted}</div>
                <div className="text-[11px] text-muted">{career.evidenceCount.projectsCompleted} projects total · {career.evidenceCount.bossesPassed} bosses</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Components */}
      <section className="card p-5">
        <h2 className="font-bold">How the score is built (total 100)</h2>
        <div className="mt-3 space-y-3">
          {career.components.map((c) => (
            <div key={c.key} className="rounded-xl border border-line bg-surface2/40 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium">{c.label}</span>
                <span className="text-xs text-muted">{c.score}/{c.max} points</span>
              </div>
              <ProgressBar value={(c.score / c.max) * 100} className="mt-2" tone={c.score / c.max >= 0.8 ? "success" : c.score / c.max < 0.5 ? "danger" : "accent"} />
              <p className="mt-1.5 text-xs text-muted">{c.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="flex items-center gap-2 font-bold"><CheckCircle2 size={16} className="text-success" /> Strengths</h2>
          {career.strengths.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No component is at 80% yet. Complete lessons with mastery and solve exercises independently to build your first strength.</p>
          ) : (
            <ul className="mt-2 space-y-1.5 text-sm text-muted">
              {career.strengths.map((s, i) => <li key={i} className="flex gap-2"><span className="text-success">•</span><span>{s}</span></li>)}
            </ul>
          )}
        </section>
        <section className="card p-5">
          <h2 className="flex items-center gap-2 font-bold"><AlertTriangle size={16} className="text-gold" /> Weaknesses &amp; gaps</h2>
          {career.weaknesses.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No weak component detected — keep evidence fresh with reviews and another mock interview.</p>
          ) : (
            <ul className="mt-2 space-y-1.5 text-sm text-muted">
              {career.weaknesses.map((s, i) => <li key={i} className="flex gap-2"><span className="text-gold">•</span><span>{s}</span></li>)}
            </ul>
          )}
        </section>
      </div>

      {/* Job titles */}
      <section className="card p-5">
        <h2 className="flex items-center gap-2 font-bold"><Briefcase size={16} className="text-accent" /> Recommended job titles</h2>
        <p className="mt-1 text-xs text-muted">Fit is estimated from your actual evidence for each role&apos;s requirements. Treat it as guidance on what to strengthen next, not a guarantee.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {career.jobTitles.map((j) => (
            <div key={j.title} className="rounded-xl border border-line bg-surface2/40 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">{j.title}</span>
                <span className="text-sm font-bold text-accent">{j.fit}%</span>
              </div>
              <ProgressBar value={j.fit} className="mt-2" tone={j.fit >= 70 ? "success" : j.fit >= 45 ? "accent" : "gold"} />
              <p className="mt-1.5 text-xs text-muted">{j.reason}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Skills + portfolio improvements */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="flex items-center gap-2 font-bold"><TrendingUp size={16} className="text-accent" /> Demonstrated Python skills</h2>
          <div className="mt-3 space-y-2.5">
            {career.demonstratedSkills.map((s) => (
              <div key={s.skill}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{s.skill}</span>
                  <span className="text-xs text-muted">{s.level}%</span>
                </div>
                <ProgressBar value={s.level} className="mt-1 h-1.5" tone={s.level >= 70 ? "success" : "accent"} />
                <div className="mt-0.5 text-[11px] text-muted">{s.evidence}</div>
              </div>
            ))}
          </div>
        </section>
        <section className="card p-5">
          <h2 className="font-bold">Portfolio improvements</h2>
          <ul className="mt-2 space-y-2 text-sm text-muted">
            {career.portfolioImprovements.map((p, i) => (
              <li key={i} className="flex gap-2"><span className="text-accent">→</span><span>{p}</span></li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/projects" className="btn-soft text-sm">Open projects <ArrowRight size={14} /></Link>
            <Link href="/learn" className="btn-ghost text-sm">Progression map</Link>
          </div>
        </section>
      </div>

      {/* Mock interviews */}
      <section className="card p-5">
        <h2 className="flex items-center gap-2 font-bold"><Mic size={16} className="text-accent2" /> Mock technical interviews</h2>
        <p className="mt-1 max-w-3xl text-sm text-muted">
          Each interview has 6 questions: Python knowledge, reading code aloud, debugging, presenting a project, and a behavioural question. You answer in writing, then get a score, specific feedback, and model answers.
        </p>
        <div className="mt-3 rounded-xl border border-line bg-surface2/50 p-3 text-xs text-muted">
          <strong className="text-fg">Interview mode:</strong>{" "}
          {aiConfigured === null ? "checking…" : aiConfigured ? "AI interviewer — an AI model scores each answer against the key points." : "Guided mode — no AI key is configured, so answers are scored by a transparent deterministic rubric (key-point coverage, depth, structure) with model answers. Add your own key in Profile → AI provider key to enable the AI interviewer."}
        </div>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div className="min-w-[220px]">
            <label className="label" htmlFor="role">Target role</label>
            <select id="role" className="input" value={role} onChange={(e) => setRole(e.target.value)}>
              {INTERVIEW_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <button type="button" onClick={startInterview} disabled={starting} className="btn-primary">
            <Play size={15} /> {starting ? "Preparing…" : "Start mock interview"}
          </button>
        </div>
        {state.interviews.length > 0 && (
          <div className="mt-4">
            <h3 className="text-sm font-semibold">Your interview history</h3>
            <div className="mt-2 divide-y divide-line">
              {state.interviews.map((iv) => (
                <Link key={iv.id} href={`/career/interview/${iv.id}`} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm transition hover:text-accent">
                  <span>
                    <span className="font-medium">{iv.role}</span>
                    <span className="ml-2 text-xs text-muted">{timeAgo(iv.completedAt)}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <Pill tone={iv.score >= 80 ? "success" : iv.score >= 60 ? "gold" : "muted"}>{iv.score}/100</Pill>
                    <ArrowRight size={14} className="text-muted" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Report */}
      <section className="card p-5">
        <h2 className="flex items-center gap-2 font-bold"><FileCheck2 size={16} className="text-accent" /> Career-readiness report</h2>
        <p className="mt-1 max-w-3xl text-sm text-muted">
          Generate a snapshot report you can keep and refer back to. It lists demonstrated skills, completed projects, strengths, weaknesses, interview readiness, job titles, and portfolio actions — generated from the same evidence above.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" onClick={generateReport} disabled={reporting} className="btn-primary">
            <Award size={15} /> {reporting ? "Generating…" : state.hasReport ? "Regenerate report" : "Generate career report"}
          </button>
          {state.hasReport && <span className="text-xs text-muted">Last generated: {timeAgo(state.lastReportAt)}</span>}
        </div>
        {state.hasReport && (
          <div className="mt-4 rounded-xl border border-line bg-surface2/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-semibold">Latest report summary</div>
              <Pill tone={career.readiness >= 60 ? "success" : "gold"}>{career.readiness}/100 · {career.tier}</Pill>
            </div>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-muted">Demonstrated skills</div>
                <ul className="mt-1 space-y-0.5 text-xs text-muted">
                  {career.demonstratedSkills.filter((s) => s.level > 0).map((s) => (
                    <li key={s.skill}>{s.skill} — {s.level}% ({s.evidence})</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-muted">Interview readiness &amp; next actions</div>
                <div className="mt-1 text-xs text-muted">Interview readiness: {career.interviewReadiness}% · best score {career.bestInterviewScore} across {career.interviewsCompleted} interview(s).</div>
                <ul className="mt-1 space-y-0.5 text-xs text-muted">
                  {career.portfolioImprovements.map((p, i) => <li key={i}>• {p}</li>)}
                </ul>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Level 12 lessons */}
      <section className="card p-5">
        <h2 className="font-bold">Level 12 · Career preparation lessons</h2>
        <p className="mt-1 text-sm text-muted">Learn how to read job descriptions, build your GitHub profile and portfolio, write a technical resume, and handle interviews.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {level12.map((l) => (
            <Link key={l.id} href={`/learn/${l.id}`} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface2/40 p-3 text-sm transition hover:border-accent/50">
              <div>
                <div className="font-medium">{l.title}</div>
                <div className="text-xs text-muted">+{l.xp} XP · {l.minutes} min</div>
              </div>
              <ArrowRight size={15} className={state.lessons[l.id]?.completed ? "text-success" : state.lessons[l.id]?.unlocked ? "text-accent" : "text-muted"} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
