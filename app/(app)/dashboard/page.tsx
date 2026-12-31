"use client";

import Link from "next/link";
import { ArrowRight, Flame, Zap, Trophy, Target, BookOpen, FolderKanban, Briefcase, Swords, RefreshCw } from "lucide-react";
import { useApp } from "@/components/app-context";
import { PageLoader, ProgressBar, RichText, AchIcon, Pill, fmtMinutes, timeAgo } from "@/components/ui";
import { LEVELS } from "@/lib/curriculum";

function StatCard({ icon, label, value, sub, href }: { icon: React.ReactNode; label: string; value: string; sub?: string; href?: string }) {
  const inner = (
    <div className="card h-full p-4 transition hover:border-accent/50">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</span>
        <span className="text-muted">{icon}</span>
      </div>
      <div className="mt-2 text-2xl font-bold">{value}</div>
      {sub && <div className="mt-1 text-xs text-muted">{sub}</div>}
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

export default function DashboardPage() {
  const { state } = useApp();
  if (!state) return <PageLoader />;

  const next = state.nextLesson;
  const nextLevel = next ? LEVELS.find((l) => l.id === next.level) : null;
  const activeQuests = state.quests.filter((q) => q.kind !== "side" && !q.claimed).slice(0, 3);
  const readyToClaim = state.quests.filter((q) => q.complete && !q.claimed).length;
  const inProgressProjects = Object.values(state.projects).filter((p) => p.status === "in_progress").slice(0, 3);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const masteryWeak = [...state.masteryByConcept].sort((a, b) => a.mastery - b.mastery).slice(0, 5);
  const maxXp = Math.max(1, ...state.xpByDay.map((d) => d.xp));
  const dailyGoal = state.prefs.dailyGoalMinutes;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{greeting}, {state.user.name.split(" ")[0]}</h1>
        <p className="mt-1 text-sm text-muted">
          {state.streak > 0 ? `${state.streak}-day streak — ` : ""}
          {fmtMinutes(state.minutesToday)} studied today of your {dailyGoal}-minute daily goal.
        </p>
      </div>

      {/* Next step */}
      <section className="card fade-up overflow-hidden">
        <div className="grid gap-0 lg:grid-cols-[1.6fr_1fr]">
          <div className="p-5 sm:p-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-accent">
              <Target size={14} /> Your next step
            </div>
            {next ? (
              <>
                <h2 className="mt-2 text-xl font-bold">{next.title}</h2>
                <div className="mt-1 text-sm text-muted">
                  Level {next.level} · {next.levelTitle}
                </div>
                <p className="mt-2 text-sm text-muted">{next.reason}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={`/learn/${next.id}`} className="btn-primary">
                    {state.lessons[next.id]?.status === "in_progress" ? "Continue lesson" : "Start lesson"} <ArrowRight size={16} />
                  </Link>
                  {state.dueReviews.length > 0 && (
                    <Link href="/review" className="btn-soft">
                      <RefreshCw size={15} /> {state.dueReviews.length} review{state.dueReviews.length === 1 ? "" : "s"} due
                    </Link>
                  )}
                  {readyToClaim > 0 && (
                    <Link href="/quests" className="btn-soft">
                      <Trophy size={15} /> {readyToClaim} reward{readyToClaim === 1 ? "" : "s"} to claim
                    </Link>
                  )}
                </div>
              </>
            ) : (
              <>
                <h2 className="mt-2 text-xl font-bold">All lessons completed</h2>
                <p className="mt-2 text-sm text-muted">Every lesson is done. Keep skills sharp with reviews and boss assessments, and finish your capstones.</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href="/review" className="btn-primary">Review due lessons</Link>
                  <Link href="/projects" className="btn-soft">Work on projects</Link>
                </div>
              </>
            )}
          </div>
          <div className="border-t border-line bg-surface2/40 p-5 sm:p-6 lg:border-l lg:border-t-0">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted">Current module</div>
            {nextLevel ? (
              <>
                <div className="mt-2 flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold" style={{ backgroundColor: nextLevel.color + "22", color: nextLevel.color }}>
                    {nextLevel.id}
                  </span>
                  <div className="font-semibold">{nextLevel.title}</div>
                </div>
                <p className="mt-2 text-sm text-muted">{nextLevel.subtitle}</p>
                <div className="mt-4 text-xs text-muted">Level mastery</div>
                <ProgressBar value={state.levels.find((l) => l.id === nextLevel.id)?.masteryAvg ?? 0} className="mt-1.5" />
              </>
            ) : (
              <p className="mt-2 text-sm text-muted">Core curriculum complete.</p>
            )}
            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between text-xs text-muted">
                <span>Daily XP chart (last 14 days)</span>
                <span>{state.xpByDay.reduce((s, d) => s + d.xp, 0).toLocaleString()} XP</span>
              </div>
              <div className="flex h-14 items-end gap-1" aria-hidden>
                {state.xpByDay.map((d) => (
                  <div key={d.day} className="flex-1 rounded-t bg-accent" style={{ height: `${Math.max(4, Math.round((d.xp / maxXp) * 100))}%` }} title={`${d.day}: ${d.xp} XP`} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<Zap size={16} className="text-gold" />} label="Total XP" value={state.xp.toLocaleString()} sub={`${state.rank.name} · Rank ${state.rank.index}/10`} href="/profile" />
        <StatCard icon={<Flame size={16} className="text-accent2" />} label="Streak" value={`${state.streak} day${state.streak === 1 ? "" : "s"}`} sub={`Longest: ${state.longestStreak} days${state.activeToday ? " · active today" : ""}`} />
        <StatCard icon={<BookOpen size={16} className="text-accent" />} label="Lessons" value={`${state.lessonsCompleted}/${state.totalLessons}`} sub={`${state.totalCoreLessons} core lessons · ${state.quizzesPassed} quizzes passed`} href="/learn" />
        <StatCard icon={<Briefcase size={16} className="text-accent2" />} label="Career readiness" value={`${state.career.readiness}/100`} sub={state.career.tier} href="/career" />
        <StatCard icon={<FolderKanban size={16} className="text-accent" />} label="Projects" value={`${state.projectsCompleted}/${state.totalProjects}`} sub={`${state.capstonesCompleted} capstone${state.capstonesCompleted === 1 ? "" : "s"} completed`} href="/projects" />
        <StatCard icon={<Swords size={16} className="text-gold" />} label="Bosses" value={`${state.bossesPassed}/${state.totalBosses}`} sub="Combined-skills assessments passed" href="/quests" />
        <StatCard icon={<RefreshCw size={16} className="text-accent" />} label="Due reviews" value={`${state.dueReviews.length}`} sub={`${state.reviewSchedule.length} lessons in spaced review`} href="/review" />
        <StatCard icon={<Trophy size={16} className="text-gold" />} label="Achievements" value={`${state.achievements.filter((a) => a.unlocked).length}/${state.achievements.length}`} sub={`${state.quests.filter((q) => q.claimed).length} quests claimed`} href="/profile" />
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Quests */}
        <section className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Active quests</h2>
            <Link href="/quests" className="link text-xs">All quests</Link>
          </div>
          <div className="mt-3 space-y-3">
            {activeQuests.length === 0 && <p className="text-sm text-muted">No open quests. Check the quests page.</p>}
            {activeQuests.map((q) => (
              <div key={q.id} className="rounded-xl border border-line bg-surface2/50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">{q.title}</span>
                  <Pill tone={q.complete ? "gold" : "muted"}>{q.xp} XP</Pill>
                </div>
                <p className="mt-1 text-xs text-muted">{q.description}</p>
                <ProgressBar value={(q.progress / q.target) * 100} className="mt-2" tone={q.complete ? "gold" : "accent"} />
                <div className="mt-1 text-[11px] text-muted">{q.progress}/{q.target}{q.complete ? " · ready to claim" : ""}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Mastery */}
        <section className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Knowledge mastery</h2>
            <Link href="/learn" className="link text-xs">Curriculum</Link>
          </div>
          {masteryWeak.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No lesson attempts yet. Start your first lesson to see mastery here.</p>
          ) : (
            <div className="mt-3 space-y-3">
              {masteryWeak.map((m) => (
                <Link key={m.lessonId} href={`/learn/${m.lessonId}`} className="block rounded-xl border border-line bg-surface2/40 p-3 transition hover:border-accent/50">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate font-medium">{m.lessonTitle}</span>
                    <span className="text-xs text-muted">{m.mastery}%</span>
                  </div>
                  <ProgressBar value={m.mastery} className="mt-2" tone={m.mastery >= 70 ? "success" : m.mastery >= 40 ? "gold" : "accent"} />
                </Link>
              ))}
              <p className="text-[11px] text-muted">Lowest mastery first — revisiting these raises your score fastest.</p>
            </div>
          )}
        </section>

        {/* Achievements + projects */}
        <section className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Recent achievements</h2>
            <Link href="/profile" className="link text-xs">All</Link>
          </div>
          {state.recentAchievements.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Solve an exercise or pass a knowledge check to unlock your first achievement.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {state.recentAchievements.map((a) => (
                <div key={a.id} className="flex items-center gap-3 rounded-xl border border-line bg-surface2/40 p-3">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${a.tier === "platinum" ? "bg-accent2/20 text-accent2" : a.tier === "gold" ? "bg-gold/20 text-gold" : a.tier === "silver" ? "bg-accent/15 text-accent" : "bg-surface2 text-muted"}`}>
                    <AchIcon name={a.icon} size={16} />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{a.title}</div>
                    <div className="truncate text-xs text-muted">{a.description}</div>
                  </div>
                  <span className="ml-auto shrink-0 text-[10px] text-muted">{timeAgo(a.unlockedAt)}</span>
                </div>
              ))}
            </div>
          )}
          {inProgressProjects.length > 0 && (
            <div className="mt-5">
              <h3 className="text-sm font-semibold">Projects in progress</h3>
              <div className="mt-2 space-y-2">
                {inProgressProjects.map((p) => (
                  <Link key={p.projectId} href={`/projects/${p.projectId}`} className="block rounded-lg border border-line bg-surface2/40 px-3 py-2 text-sm transition hover:border-accent/50">
                    {p.projectId}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Career summary */}
      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Career readiness progress</h2>
          <Link href="/career" className="btn-soft text-xs">Open career centre <ArrowRight size={14} /></Link>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <span className="text-3xl font-bold">{state.career.readiness}<span className="text-base font-medium text-muted">/100</span></span>
          <Pill tone={state.career.readiness >= 60 ? "success" : state.career.readiness >= 35 ? "gold" : "muted"}>{state.career.tier}</Pill>
        </div>
        <RichText text={state.career.summary} className="mt-2 text-sm text-muted" />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {state.career.components.map((c) => (
            <div key={c.key} className="rounded-xl border border-line bg-surface2/40 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-fg">{c.label}</span>
                <span className="text-muted">{c.score}/{c.max}</span>
              </div>
              <ProgressBar value={(c.score / c.max) * 100} className="mt-2" tone={c.score / c.max >= 0.8 ? "success" : c.score / c.max < 0.5 ? "danger" : "accent"} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
