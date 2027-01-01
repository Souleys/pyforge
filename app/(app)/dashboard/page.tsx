"use client";

import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { useApp } from "@/components/app-context";
import { PageLoader, ProgressBar, RichText, AchIcon, fmtMinutes, timeAgo, PageHeader } from "@/components/ui";
import { LEVELS } from "@/lib/curriculum/levels";

function SummaryItem({ href, label, value, sub }: { href: string; label: string; value: string; sub: string }) {
  return (
    <Link href={href} className="group block">
      <div className="text-xs text-muted">{label}</div>
      <div className="mt-1 text-xl font-bold tracking-tight transition-colors group-hover:text-accent">{value}</div>
      <div className="mt-0.5 text-xs text-muted">{sub}</div>
    </Link>
  );
}

export default function DashboardPage() {
  const { state } = useApp();
  if (!state) return <PageLoader />;

  const next = state.nextLesson;
  const nextLevel = next ? LEVELS.find((l) => l.id === next.level) : null;
  const levelMastery = nextLevel ? (state.levels.find((l) => l.id === nextLevel.id)?.masteryAvg ?? 0) : 0;
  const activeQuests = state.quests.filter((q) => q.kind !== "side" && !q.claimed).slice(0, 3);
  const readyToClaim = state.quests.filter((q) => q.complete && !q.claimed && q.kind !== "side").length;
  const inProgressProjects = Object.values(state.projects).filter((p) => p.status === "in_progress").slice(0, 3);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const masteryWeak = [...state.masteryByConcept].sort((a, b) => a.mastery - b.mastery).slice(0, 5);
  // Fill all 14 days so the chart keeps a steady shape, including days with no XP.
  const xpByDay = new Map(state.xpByDay.map((d) => [d.day, d.xp]));
  const xpDays: { day: string; xp: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    xpDays.push({ day: key, xp: xpByDay.get(key) ?? 0 });
  }
  const maxXp = Math.max(1, ...xpDays.map((d) => d.xp));
  const xp14 = xpDays.reduce((s, d) => s + d.xp, 0);
  const dailyGoal = state.prefs.dailyGoalMinutes;
  const nextInProgress = next ? state.lessons[next.id]?.status === "in_progress" : false;
  const unlockedAchievements = state.achievements.filter((a) => a.unlocked).length;
  const claimedQuests = state.quests.filter((q) => q.claimed).length;

  const stats: { label: string; value: string; href?: string }[] = [
    { label: "Longest streak", value: `${state.longestStreak} day${state.longestStreak === 1 ? "" : "s"}${state.activeToday ? ", active today" : ", not active yet today"}` },
    { label: "Study time", value: `${fmtMinutes(state.totalMinutes)} total, ${fmtMinutes(state.minutesToday)} today of ${dailyGoal} min goal`, href: "/profile" },
    { label: "Projects", value: `${state.projectsCompleted} of ${state.totalProjects}, ${state.capstonesCompleted} capstone${state.capstonesCompleted === 1 ? "" : "s"} completed`, href: "/projects" },
    { label: "Bosses", value: `${state.bossesPassed} of ${state.totalBosses} passed`, href: "/quests" },
    { label: "Quizzes passed", value: `${state.quizzesPassed} of ${state.totalCoreLessons} core lessons` },
    { label: "Due reviews", value: `${state.dueReviews.length} due, ${state.reviewSchedule.length} in spaced review`, href: "/review" },
    { label: "Achievements", value: `${unlockedAchievements} of ${state.achievements.length} unlocked`, href: "/profile" },
    { label: "Quests claimed", value: `${claimedQuests} claimed`, href: "/quests" },
  ];

  return (
    <div className="page">
      <PageHeader title={`${greeting}, ${state.user.name.split(" ")[0]}`}>
        {state.streak > 0 ? `${state.streak}-day streak. ` : ""}
        {fmtMinutes(state.minutesToday)} studied today of your {dailyGoal}-minute goal.
      </PageHeader>

      {(!state.user.emailVerified || !state.onboardingDone) && (
        <div className="grid gap-3 md:grid-cols-2">
          {!state.user.emailVerified && (
            <section className="notice">
              <div className="font-medium">Confirm your email</div>
              <p className="mt-1 text-muted">Your account works now. Confirm the email when you can, so password reset can reach you.</p>
              <button
                type="button"
                className="btn-soft mt-3 text-sm"
                onClick={async () => {
                  const res = await fetch("/api/auth/resend-verification", { method: "POST" });
                  const data = await res.json().catch(() => ({}));
                  window.alert(String(data.message ?? data.error ?? "Verification requested."));
                }}
              >
                Resend verification link
              </button>
            </section>
          )}
          {!state.onboardingDone && (
            <section className="notice">
              <div className="font-medium">New here, or already know some Python?</div>
              <p className="mt-1 text-muted">Take an optional placement check. A strong score unlocks later early levels without marking those lessons complete.</p>
              <button
                type="button"
                className="btn-soft mt-3 text-sm"
                onClick={async () => {
                  const answers = { p1: "1", p2: "0", p3: "2", p4: "1" };
                  // The dashboard button opens the placement page rather than submitting answers here.
                  window.location.href = "/placement";
                  void answers;
                }}
              >
                Take the placement check
              </button>
            </section>
          )}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.8fr)] lg:items-start">
        {/* The one thing to do now. */}
        <section className="rounded-xl bg-surface px-5 py-6 sm:px-6">
          <p className="text-sm text-muted">Next step</p>
          {next ? (
            <>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-[1.75rem]">{next.title}</h2>
              <p className="mt-2 text-sm text-muted">Level {next.level}, {next.levelTitle}</p>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{next.reason}</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                <Link href={`/learn/${next.id}`} className="btn-primary">
                  {nextInProgress ? "Continue lesson" : "Start lesson"} <ArrowRight size={16} />
                </Link>
                {state.dueReviews.length > 0 && (
                  <Link href="/review" className="link text-sm">
                    {state.dueReviews.length} review{state.dueReviews.length === 1 ? "" : "s"} due
                  </Link>
                )}
                {readyToClaim > 0 && (
                  <Link href="/quests" className="link text-sm">
                    {readyToClaim} reward{readyToClaim === 1 ? "" : "s"} to claim
                  </Link>
                )}
              </div>
            </>
          ) : (
            <>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-[1.75rem]">All lessons completed</h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
                Every lesson is done. Keep skills sharp with reviews and boss assessments, and finish your capstones.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                <Link href="/review" className="btn-primary">Review due lessons <ArrowRight size={16} /></Link>
                <Link href="/projects" className="link text-sm">Work on projects</Link>
              </div>
            </>
          )}
        </section>

        {/* Quiet numbers. Each one links to the page with the full picture. */}
        <section aria-label="Progress summary" className="grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-1">
          <SummaryItem
            href="/profile"
            label="Total XP"
            value={state.xp.toLocaleString()}
            sub={`${state.rank.name}, rank ${state.rank.index} of 10`}
          />
          <SummaryItem
            href="/profile"
            label="Streak"
            value={`${state.streak} day${state.streak === 1 ? "" : "s"}`}
            sub={state.activeToday ? "Active today" : "Not active yet today"}
          />
          <SummaryItem
            href="/learn"
            label="Lessons"
            value={`${state.lessonsCompleted} of ${state.totalLessons}`}
            sub={`${state.quizzesPassed} quizzes passed`}
          />
          <SummaryItem
            href="/career"
            label="Career readiness"
            value={`${state.career.readiness}/100`}
            sub={state.career.tier}
          />
        </section>
      </div>

      {/* Everything else stays one click away. */}
      <details className="group border-t border-line/80 pt-6">
        <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 rounded-lg text-sm font-medium text-muted transition-colors hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
          <ChevronDown size={16} className="transition-transform group-open:rotate-180" />
          More details
        </summary>

        <div className="space-y-10 pt-8">
          {/* Module and recent XP */}
          <section>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-sm font-semibold">Current module</h2>
              <Link href="/learn" className="link text-xs">Progression map</Link>
            </div>
            {nextLevel ? (
              <>
                <p className="mt-3 font-semibold">{nextLevel.title}</p>
                <p className="mt-0.5 text-sm text-muted">{nextLevel.subtitle}</p>
                <div className="mt-3 max-w-sm">
                  <div className="mb-1 flex justify-between text-xs text-muted">
                    <span>Level mastery</span>
                    <span>{levelMastery}%</span>
                  </div>
                  <ProgressBar value={levelMastery} />
                </div>
              </>
            ) : (
              <p className="mt-3 text-sm text-muted">Core curriculum complete.</p>
            )}
            <div className="mt-6 max-w-md">
              <div className="flex items-baseline justify-between text-xs text-muted">
                <span>XP, last 14 days</span>
                <span>{xp14.toLocaleString()} XP</span>
              </div>
              <div className="mt-2 flex h-14 items-end gap-1" aria-hidden>
                {xpDays.map((d) => (
                  <div
                    key={d.day}
                    className={`flex-1 rounded-t ${d.xp > 0 ? "bg-accent" : "bg-surface2"}`}
                    style={{ height: `${Math.max(4, Math.round((d.xp / maxXp) * 100))}%` }}
                    title={`${d.day}: ${d.xp} XP`}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* Quests */}
          <section>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-sm font-semibold">Active quests</h2>
              <Link href="/quests" className="link text-xs">All quests</Link>
            </div>
            {activeQuests.length === 0 ? (
              <p className="mt-3 text-sm text-muted">No open quests. Check the quests page.</p>
            ) : (
              <ul className="mt-2 divide-y divide-line">
                {activeQuests.map((q) => (
                  <li key={q.id} className="py-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-sm font-medium">{q.title}</span>
                      <span className="shrink-0 text-xs text-muted">{q.xp} XP</span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted">{q.description}</p>
                    <ProgressBar value={(q.progress / q.target) * 100} className="mt-2 h-1.5" />
                    <div className="mt-1 text-xs text-muted">
                      {q.progress} of {q.target}{q.complete ? ", ready to claim" : ""}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Weakest knowledge */}
          <section>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-sm font-semibold">Lowest mastery</h2>
              <Link href="/learn" className="link text-xs">Curriculum</Link>
            </div>
            {masteryWeak.length === 0 ? (
              <p className="mt-3 text-sm text-muted">No lesson attempts yet. Start your first lesson to see mastery here.</p>
            ) : (
              <>
                <ul className="mt-2 divide-y divide-line">
                  {masteryWeak.map((m) => (
                    <li key={m.lessonId}>
                      <Link href={`/learn/${m.lessonId}`} className="group flex items-center gap-4 py-3">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium transition-colors group-hover:text-accent">{m.lessonTitle}</span>
                          <ProgressBar value={m.mastery} className="mt-2 h-1.5" />
                        </span>
                        <span className="w-10 shrink-0 text-right text-xs text-muted">{m.mastery}%</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="mt-1 text-xs text-muted">Lowest mastery first. Revisit these to raise your score fastest.</p>
              </>
            )}
          </section>

          {/* Projects in progress */}
          <section>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-sm font-semibold">Projects in progress</h2>
              <Link href="/projects" className="link text-xs">All projects</Link>
            </div>
            {inProgressProjects.length === 0 ? (
              <p className="mt-3 text-sm text-muted">No projects in progress. Start one from the projects page.</p>
            ) : (
              <ul className="mt-2 divide-y divide-line">
                {inProgressProjects.map((p) => (
                  <li key={p.projectId}>
                    <Link href={`/projects/${p.projectId}`} className="group flex items-baseline justify-between gap-3 py-3">
                      <span className="min-w-0 truncate text-sm font-medium transition-colors group-hover:text-accent">
                        {state.catalog.projects.find((x) => x.id === p.projectId)?.title ?? p.projectId}
                      </span>
                      <span className="shrink-0 text-xs text-muted">{p.requirements.length} requirements verified</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Recent achievements */}
          <section>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-sm font-semibold">Recent achievements</h2>
              <Link href="/profile" className="link text-xs">All achievements</Link>
            </div>
            {state.recentAchievements.length === 0 ? (
              <p className="mt-3 text-sm text-muted">Solve an exercise or pass a knowledge check to unlock your first achievement.</p>
            ) : (
              <ul className="mt-2 divide-y divide-line">
                {state.recentAchievements.map((a) => (
                  <li key={a.id} className="flex items-center gap-3 py-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface2 text-accent">
                      <AchIcon name={a.icon} size={16} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{a.title}</div>
                      <div className="truncate text-xs text-muted">{a.description}</div>
                    </div>
                    <span className="shrink-0 text-xs text-muted">{timeAgo(a.unlockedAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Career readiness */}
          <section>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-sm font-semibold">Career readiness</h2>
              <Link href="/career" className="link text-xs">Career centre</Link>
            </div>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-2xl font-bold tracking-tight">
                {state.career.readiness}<span className="text-base font-medium text-muted">/100</span>
              </span>
              <span className="text-sm text-muted">{state.career.tier}</span>
            </div>
            <RichText text={state.career.summary} className="mt-2 max-w-2xl text-sm text-muted" />
            <div className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {state.career.components.map((c) => (
                <div key={c.key}>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-medium text-fg">{c.label}</span>
                    <span className="text-muted">{c.score}/{c.max}</span>
                  </div>
                  <ProgressBar value={(c.score / c.max) * 100} className="mt-1.5 h-1.5" />
                </div>
              ))}
            </div>
          </section>

          {/* Remaining numbers */}
          <section>
            <h2 className="text-sm font-semibold">All statistics</h2>
            <dl className="mt-2 divide-y divide-line">
              {stats.map((s) => (
                <div key={s.label} className="flex items-baseline justify-between gap-4 py-2.5 text-sm">
                  <dt className="shrink-0 text-muted">{s.label}</dt>
                  <dd className="text-right font-medium">
                    {s.href ? (
                      <Link href={s.href} className="rounded-sm hover:text-accent hover:underline hover:underline-offset-2">{s.value}</Link>
                    ) : (
                      s.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </details>
    </div>
  );
}
