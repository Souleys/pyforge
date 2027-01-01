"use client";

import Link from "next/link";
import { Check, Lock, FolderKanban, Clock, Zap, Rocket } from "lucide-react";
import { useApp } from "@/components/app-context";
import { PageLoader, Pill, ProgressBar, PageHeader } from "@/components/ui";
import { LEVELS } from "@/lib/curriculum/levels";

export default function ProjectsPage() {
  const { state } = useApp();
  if (!state) return <PageLoader />;

  const PROJECTS = state.catalog.projects;
  const levels = [...new Set(PROJECTS.map((p) => p.level))].sort((a, b) => a - b);
  const completed = Object.values(state.projects).filter((p) => p.status === "completed");

  return (
    <div className="page">
      <PageHeader title="Projects & portfolio">
        Projects turn knowledge into evidence. Each one has requirements, planning notes, an architecture sketch, milestones, testing and documentation guidance, a GitHub checklist, and a final evaluation. Complete the milestones, verify the requirements, write a short reflection, and pass at least 75% of the evaluation criteria to finish a project.
      </PageHeader>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span><strong>{completed.length}</strong> of <strong>{PROJECTS.length}</strong> projects completed</span>
          <span className="text-muted">{state.capstonesCompleted} capstones done · {completed.filter((p) => state.projects[p.projectId]?.repoUrl).length} with GitHub links</span>
        </div>
        <ProgressBar value={(completed.length / Math.max(1, PROJECTS.length)) * 100} className="mt-2 h-1.5" />
      </div>

      {levels.map((level) => {
        const list = PROJECTS.filter((p) => p.level === level);
        const meta = LEVELS.find((l) => l.id === level);
        return (
          <section key={level}>
            <div className="flex items-center gap-2">
              {level === 11 ? <Rocket size={16} className="text-accent2" /> : <FolderKanban size={16} className="text-accent" />}
              <h2 className="section-title">
                {level === 11 ? "Level 11 · Real-world capstone projects" : `Level ${level} · ${meta?.title ?? "Projects"}`}
              </h2>
            </div>
            {level === 11 && (
              <p className="mt-2 max-w-3xl text-sm text-muted">
                Capstones combine several levels of knowledge and simulate real development work: largest weight in the career-readiness report. They are harder to fake and are what interviewers ask about.
              </p>
            )}
            <ul className="mt-3 divide-y divide-line/80">
              {list.map((p) => {
                const prog = state.projects[p.id];
                const msDone = prog?.milestones.length ?? 0;
                const msTotal = p.milestoneCount;
                const reqDone = prog?.requirements.length ?? 0;
                return (
                  <li key={p.id}>
                    <Link
                      href={`/projects/${p.id}`}
                      className={`block py-4 transition hover:text-accent ${!prog?.unlocked ? "opacity-75" : ""}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-medium text-fg">{p.title}</h3>
                          <p className="mt-0.5 text-sm text-muted">{p.tagline}</p>
                        </div>
                        {prog?.status === "completed" ? (
                          <Pill tone="success"><Check size={11} /> Completed</Pill>
                        ) : !prog?.unlocked ? (
                          <Pill tone="muted"><Lock size={11} /> Locked</Pill>
                        ) : prog?.status === "in_progress" ? (
                          <Pill tone="gold">In progress</Pill>
                        ) : (
                          <Pill tone="accent">Ready</Pill>
                        )}
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
                        <span className="flex items-center gap-1"><Clock size={12} /> ~{p.hours}h</span>
                        <span className="flex items-center gap-1"><Zap size={12} className="text-gold" /> +{p.xp} XP</span>
                        <span>{p.skills.slice(0, 4).join(" · ")}</span>
                      </div>
                      {prog?.unlocked && (
                        <div className="mt-2">
                          <div className="mb-1 flex justify-between text-[11px] text-muted">
                            <span>Milestones {msDone}/{msTotal} · Requirements verified {reqDone}/{p.requirementCount}</span>
                            {prog.status === "completed" && <span>Evaluation {prog.score}%</span>}
                          </div>
                          <ProgressBar value={(msDone / Math.max(1, msTotal)) * 100} className="h-1.5" tone={prog.status === "completed" ? "success" : "accent"} />
                        </div>
                      )}
                      {!prog?.unlocked && (
                        <div className="mt-2 text-[11px] text-muted">
                          Requires: {p.requires.filter((r) => !state.lessons[r]?.completed).length} lesson(s) not completed yet
                        </div>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
