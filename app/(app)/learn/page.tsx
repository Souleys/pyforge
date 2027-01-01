"use client";

import Link from "next/link";
import { Check, Lock, Play, Swords, FolderKanban, Compass, ArrowRight } from "lucide-react";
import { useApp } from "@/components/app-context";
import { PageLoader, ProgressBar, Pill, RichText } from "@/components/ui";
import { LEVELS } from "@/lib/curriculum/levels";
import { SPECIALIZATIONS } from "@/lib/curriculum/specializations";

export default function LearnPage() {
  const { state } = useApp();
  if (!state) return <PageLoader />;

  const projectByLevel = (level: number) => state.catalog.projects.filter((p) => p.level === level);
  const capstones = state.catalog.projects.filter((p) => p.kind === "capstone");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Progression map</h1>
          <p className="mt-1 text-sm text-muted">
            {state.lessonsCompleted}/{state.totalLessons} lessons complete · {state.projectsCompleted}/{state.totalProjects} projects · {state.bossesPassed}/{state.totalBosses} bosses defeated
          </p>
        </div>
        <div className="w-full sm:w-auto sm:min-w-[200px]">
          <div className="mb-1 flex justify-between text-xs text-muted"><span>Overall mastery</span><span>{state.overallProgress}%</span></div>
          <ProgressBar value={state.overallProgress} />
        </div>
      </div>

      <div className="space-y-6">
        {LEVELS.map((lv) => {
          const levelState = state.levels.find((x) => x.id === lv.id)!;
          const lessons = state.catalog.lessons.filter((l) => l.level === lv.id);
          const boss = state.catalog.bosses.find((b) => b.level === lv.id);
          const projects = projectByLevel(lv.id);
          const isCapstoneLevel = lv.id === 11;
          const locked = !levelState.unlocked;
          return (
            <section key={lv.id} className="relative pl-0">
              <div className="card overflow-hidden">
                <div className="flex flex-wrap items-center gap-3 border-b border-line p-4 sm:p-5" style={{ background: `linear-gradient(90deg, ${lv.color}14, transparent 60%)` }}>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold" style={{ backgroundColor: lv.color + "26", color: lv.color }}>
                    {lv.id}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold">{lv.title}</h2>
                      {locked && <Pill tone="muted"><Lock size={11} /> Locked</Pill>}
                      {levelState.completedCount === levelState.lessonCount && levelState.lessonCount > 0 && <Pill tone="success"><Check size={11} /> Complete</Pill>}
                      {isCapstoneLevel && <Pill tone="accent">Capstones</Pill>}
                    </div>
                    <p className="mt-0.5 text-sm text-muted">{lv.subtitle}</p>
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
                <div className="p-4 sm:p-5">
                  <RichText text={lv.description} className="text-sm text-muted" />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {lv.outcomes.map((o, i) => (
                      <span key={i} className="chip">{o}</span>
                    ))}
                  </div>

                  {locked && !isCapstoneLevel ? (
                    <p className="mt-4 rounded-xl border border-line bg-surface2/50 p-3 text-sm text-muted">
                      <Lock size={14} className="mr-1.5 inline" />
                      Complete the previous level&apos;s lessons to unlock this stage. You can preview the lessons below, but exercises unlock in order.
                    </p>
                  ) : null}

                  {!isCapstoneLevel && (
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {lessons.map((l, idx) => {
                        const p = state.lessons[l.id];
                        const st = p?.status ?? "locked";
                        const isNext = state.nextLesson?.id === l.id;
                        return (
                          <Link
                            key={l.id}
                            href={`/learn/${l.id}`}
                            className={`group flex items-start gap-3 rounded-xl border p-3 transition ${
                              isNext ? "border-accent bg-accent/10 pulse-glow" : st === "locked" ? "border-line bg-surface2/30 opacity-70 hover:opacity-100" : "border-line bg-surface2/50 hover:border-accent/50"
                            }`}
                          >
                            <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${st === "completed" ? "bg-success/20 text-success" : st === "locked" ? "bg-surface2 text-muted" : "bg-accent/15 text-accent"}`}>
                              {st === "completed" ? <Check size={15} /> : st === "locked" ? <Lock size={12} /> : isNext ? <Play size={13} /> : idx + 1}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-sm font-semibold">{l.title}</span>
                                {isNext && <Pill tone="accent">Up next</Pill>}
                                {st === "in_progress" && <Pill tone="gold">In progress</Pill>}
                              </div>
                              <p className="mt-0.5 line-clamp-2 text-xs text-muted">{l.tagline}</p>
                              <div className="mt-2 flex items-center gap-2">
                                <ProgressBar value={p?.mastery ?? 0} className="h-1.5 max-w-[120px]" tone={st === "completed" ? "success" : "accent"} />
                                <span className="text-[11px] text-muted">{p?.mastery ?? 0}% · {l.minutes} min · +{l.xp} XP</span>
                              </div>
                              {st === "locked" && p && p.lockReasons.length > 0 && (
                                <div className="mt-1 text-[11px] text-muted">Requires: {p.lockReasons.slice(0, 2).join(", ")}{p.lockReasons.length > 2 ? "…" : ""}</div>
                              )}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  {isCapstoneLevel && (
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {capstones.map((p) => {
                        const prog = state.projects[p.id];
                        return (
                          <Link key={p.id} href={`/projects/${p.id}`} className="group rounded-xl border border-line bg-surface2/50 p-3 transition hover:border-accent/50">
                            <div className="flex items-center justify-between gap-2">
                              <span className="flex items-center gap-2 text-sm font-semibold"><FolderKanban size={15} className="text-accent" /> {p.title}</span>
                              {prog?.status === "completed" ? <Pill tone="success">Completed</Pill> : !prog?.unlocked ? <Pill tone="muted"><Lock size={11} /> Locked</Pill> : prog?.status === "in_progress" ? <Pill tone="gold">In progress</Pill> : <Pill tone="muted">Ready</Pill>}
                            </div>
                            <p className="mt-1 text-xs text-muted">{p.tagline}</p>
                            <div className="mt-1.5 text-[11px] text-muted">+{p.xp} XP · ~{p.hours}h · {p.skills.slice(0, 4).join(", ")}</div>
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  {boss && (
                    <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-gold/30 bg-gold/5 p-3">
                      <Swords size={18} className="text-gold" />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold">Boss assessment: {boss.title}</div>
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
                    <div className="mt-4">
                      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Level projects</div>
                      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {projects.map((p) => {
                          const prog = state.projects[p.id];
                          return (
                            <Link key={p.id} href={`/projects/${p.id}`} className="rounded-xl border border-line bg-surface2/40 p-3 transition hover:border-accent/50">
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate text-sm font-medium">{p.title}</span>
                                {prog?.status === "completed" ? <Check size={15} className="shrink-0 text-success" /> : !prog?.unlocked ? <Lock size={13} className="shrink-0 text-muted" /> : null}
                              </div>
                              <div className="mt-1 text-[11px] text-muted">+{p.xp} XP · ~{p.hours}h</div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Specializations */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Compass size={18} className="text-accent2" />
          <h2 className="text-xl font-bold">Optional specialization paths</h2>
        </div>
        <p className="max-w-3xl text-sm text-muted">
          After the core lessons (or alongside them), choose the direction that matches the job you want. None is required — each one points to the lessons, projects, and tools that matter for that role.
        </p>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {SPECIALIZATIONS.map((s) => {
            const done = s.coreLessons.filter((id) => state.lessons[id]?.completed).length;
            return (
              <div key={s.id} className="card p-4">
                <h3 className="font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted">{s.summary}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {s.roles.map((r) => <Pill key={r} tone="accent">{r}</Pill>)}
                </div>
                <div className="mt-3 text-xs text-muted">Recommended lessons: {done}/{s.coreLessons.length} complete</div>
                <ProgressBar value={(done / Math.max(1, s.coreLessons.length)) * 100} className="mt-1.5" />
                <div className="mt-2 text-xs text-muted">
                  Focus: {s.coreLessons.slice(0, 3).map((id) => state.catalog.lessons.find((l) => l.id === id)?.title ?? id).join(", ")}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {s.tools.slice(0, 5).map((t) => <span key={t} className="chip text-[11px]">{t}</span>)}
                </div>
                {s.projectId && state.projects[s.projectId] && (
                  <Link href={`/projects/${s.projectId}`} className="btn-soft mt-3 w-full text-xs">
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
