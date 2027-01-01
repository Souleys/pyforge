"use client";

import Link from "next/link";
import { Check, Lock, Play, Swords, FolderKanban, Compass, ArrowRight } from "lucide-react";
import { useApp } from "@/components/app-context";
import { PageLoader, ProgressBar, Pill, RichText, PageHeader } from "@/components/ui";
import { LEVELS } from "@/lib/curriculum/levels";
import { SPECIALIZATIONS } from "@/lib/curriculum/specializations";

export default function LearnPage() {
  const { state } = useApp();
  if (!state) return <PageLoader />;

  const projectByLevel = (level: number) => state.catalog.projects.filter((p) => p.level === level);
  const capstones = state.catalog.projects.filter((p) => p.kind === "capstone");

  return (
    <div className="page">
      <PageHeader
        title="Progression map"
        action={
          <div className="w-full sm:w-52">
            <div className="mb-1 flex justify-between text-xs text-muted"><span>Overall mastery</span><span>{state.overallProgress}%</span></div>
            <ProgressBar value={state.overallProgress} />
          </div>
        }
      >
        {state.lessonsCompleted}/{state.totalLessons} lessons complete · {state.projectsCompleted}/{state.totalProjects} projects · {state.bossesPassed}/{state.totalBosses} bosses defeated
      </PageHeader>

      <div className="space-y-10">
        {LEVELS.map((lv) => {
          const levelState = state.levels.find((x) => x.id === lv.id)!;
          const lessons = state.catalog.lessons.filter((l) => l.level === lv.id);
          const boss = state.catalog.bosses.find((b) => b.level === lv.id);
          const projects = projectByLevel(lv.id);
          const isCapstoneLevel = lv.id === 11;
          const locked = !levelState.unlocked;
          return (
            <section key={lv.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-sm font-semibold" style={{ backgroundColor: lv.color + "26", color: lv.color }}>
                    {lv.id}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold tracking-tight">{lv.title}</h2>
                      {locked && <Pill tone="muted"><Lock size={11} /> Locked</Pill>}
                      {levelState.completedCount === levelState.lessonCount && levelState.lessonCount > 0 && <Pill tone="success"><Check size={11} /> Complete</Pill>}
                      {isCapstoneLevel && <Pill tone="accent">Capstones</Pill>}
                    </div>
                    <p className="mt-0.5 text-sm text-muted">{lv.subtitle}</p>
                  </div>
                </div>
                {!isCapstoneLevel && (
                  <div className="w-full sm:w-44">
                    <div className="mb-1 flex justify-between text-[11px] text-muted">
                      <span>{levelState.completedCount}/{levelState.lessonCount} lessons</span>
                      <span>{levelState.masteryAvg}%</span>
                    </div>
                    <ProgressBar value={levelState.masteryAvg} tone={levelState.masteryAvg >= 70 ? "success" : "accent"} />
                  </div>
                )}
              </div>
              <RichText text={lv.description} className="mt-3 max-w-3xl text-sm text-muted" />
              <p className="mt-2 text-xs text-muted">{lv.outcomes.join(" · ")}</p>

              {locked && !isCapstoneLevel ? (
                <p className="mt-3 text-sm text-muted">
                  <Lock size={14} className="mr-1.5 inline" />
                  Complete the previous level&apos;s lessons to unlock this stage. You can preview the lessons below, but exercises unlock in order.
                </p>
              ) : null}

              {!isCapstoneLevel && (
                <ul className="mt-4 divide-y divide-line/80">
                  {lessons.map((l, idx) => {
                    const p = state.lessons[l.id];
                    const st = p?.status ?? "locked";
                    const isNext = state.nextLesson?.id === l.id;
                    return (
                      <li key={l.id}>
                        <Link
                          href={`/learn/${l.id}`}
                          className={`group flex items-start gap-3 py-3 transition ${st === "locked" ? "opacity-70 hover:opacity-100" : ""}`}
                        >
                          <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${st === "completed" ? "bg-success/20 text-success" : st === "locked" ? "bg-surface2 text-muted" : "bg-accent/15 text-accent"}`}>
                            {st === "completed" ? <Check size={15} /> : st === "locked" ? <Lock size={12} /> : isNext ? <Play size={13} /> : idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className={`text-sm font-medium ${isNext ? "text-accent" : ""}`}>{l.title}</span>
                              {isNext && <Pill tone="accent">Up next</Pill>}
                              {st === "in_progress" && <Pill tone="gold">In progress</Pill>}
                            </div>
                            <p className="mt-0.5 text-xs text-muted">{l.tagline}</p>
                            <div className="mt-1.5 text-[11px] text-muted">{p?.mastery ?? 0}% · {l.minutes} min · +{l.xp} XP</div>
                            {st === "locked" && p && p.lockReasons.length > 0 && (
                              <div className="mt-1 text-[11px] text-muted">Requires: {p.lockReasons.slice(0, 2).join(", ")}{p.lockReasons.length > 2 ? "…" : ""}</div>
                            )}
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}

              {isCapstoneLevel && (
                <ul className="mt-4 divide-y divide-line/80">
                  {capstones.map((p) => {
                    const prog = state.projects[p.id];
                    return (
                      <li key={p.id}>
                        <Link href={`/projects/${p.id}`} className="group flex items-start justify-between gap-3 py-3">
                          <span>
                            <span className="flex items-center gap-2 text-sm font-medium"><FolderKanban size={15} className="text-accent" /> {p.title}</span>
                            <span className="mt-1 block text-xs text-muted">{p.tagline}</span>
                            <span className="mt-1 block text-[11px] text-muted">+{p.xp} XP · ~{p.hours}h · {p.skills.slice(0, 4).join(", ")}</span>
                          </span>
                          {prog?.status === "completed" ? <Pill tone="success">Completed</Pill> : !prog?.unlocked ? <Pill tone="muted"><Lock size={11} /> Locked</Pill> : prog?.status === "in_progress" ? <Pill tone="gold">In progress</Pill> : <Pill tone="muted">Ready</Pill>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}

              {boss && (
                <div className="mt-4 flex flex-wrap items-center gap-3 py-2">
                  <Swords size={16} className="text-gold" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium">Boss assessment: {boss.title}</div>
                    <div className="text-xs text-muted">{boss.description}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {levelState.bossPassed && <Pill tone="gold">Defeated</Pill>}
                    <Link href={`/bosses/${boss.id}`} className={levelState.bossPassed ? "btn-soft text-xs" : "btn-gold text-xs"}>
                      {levelState.bossPassed ? "Rematch" : "Challenge"} <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              )}

              {projects.length > 0 && !isCapstoneLevel && (
                <div className="mt-3">
                  <div className="text-xs font-medium text-muted">Level projects</div>
                  <ul className="mt-1 divide-y divide-line/80">
                    {projects.map((p) => {
                      const prog = state.projects[p.id];
                      return (
                        <li key={p.id}>
                          <Link href={`/projects/${p.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                            <span className="truncate font-medium">{p.title}</span>
                            <span className="flex shrink-0 items-center gap-2 text-[11px] text-muted">
                              +{p.xp} XP · ~{p.hours}h
                              {prog?.status === "completed" ? <Check size={15} className="text-success" /> : !prog?.unlocked ? <Lock size={13} /> : null}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </section>
          );
        })}
      </div>

      <section className="border-t border-line/80 pt-8">
        <div className="flex items-center gap-2">
          <Compass size={18} className="text-accent2" />
          <h2 className="text-lg font-semibold tracking-tight">Optional specialization paths</h2>
        </div>
        <p className="mt-2 max-w-3xl text-sm text-muted">
          After the core lessons (or alongside them), choose the direction that matches the job you want. None is required — each one points to the lessons, projects, and tools that matter for that role.
        </p>
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          {SPECIALIZATIONS.map((s) => {
            const done = s.coreLessons.filter((id) => state.lessons[id]?.completed).length;
            return (
              <div key={s.id}>
                <h3 className="font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted">{s.summary}</p>
                <p className="mt-2 text-xs text-muted">{s.roles.join(" · ")}</p>
                <div className="mt-3 text-xs text-muted">Recommended lessons: {done}/{s.coreLessons.length} complete</div>
                <ProgressBar value={(done / Math.max(1, s.coreLessons.length)) * 100} className="mt-1.5 h-1.5" />
                <p className="mt-2 text-xs text-muted">
                  Focus: {s.coreLessons.slice(0, 3).map((id) => state.catalog.lessons.find((l) => l.id === id)?.title ?? id).join(", ")}
                </p>
                <p className="mt-1 text-xs text-muted">{s.tools.slice(0, 5).join(" · ")}</p>
                {s.projectId && state.projects[s.projectId] && (
                  <Link href={`/projects/${s.projectId}`} className="btn-soft mt-3 text-xs">
                    Project: {state.catalog.projects.find((p) => p.id === s.projectId)?.title ?? s.projectId} <ArrowRight size={13} />
                  </Link>
                )}
                <ul className="mt-3 space-y-1 text-xs text-muted">
                  {s.nextSteps.slice(0, 3).map((n, i) => <li key={i}>• {n}</li>)}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
