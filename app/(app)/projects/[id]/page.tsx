"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Lock, ListChecks, Milestone, FlaskConical, Bug, FileText, GitBranch, ClipboardCheck, Save, ExternalLink, Rocket } from "lucide-react";
import { useApp } from "@/components/app-context";
import { PageLoader, Pill, ProgressBar, RichText } from "@/components/ui";
import { LEVELS } from "@/lib/curriculum/levels";
import type { Project } from "@/lib/curriculum/types";
import type { ProjectProgressView } from "@/lib/types";
import CodeEditor from "@/components/code-editor";

export default function ProjectPage() {
  const params = useParams<{ id: string }>();
  const projectId = String(params.id ?? "");
  const { state, post, toast } = useApp();
  const [project, setProject] = useState<Project | null>(null);
  const [autoChecks, setAutoChecks] = useState<{ id: string; title: string }[]>([]);
  const [files, setFiles] = useState<Record<string, string>>({});
  const [activeFile, setActiveFile] = useState("main.py");
  const [checkResults, setCheckResults] = useState<{ id: string; title: string; passed: boolean; message: string }[]>([]);
  const [repo, setRepo] = useState("");
  const [notes, setNotes] = useState("");
  const [checks, setChecks] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/content/project/${encodeURIComponent(projectId)}`)
      .then((r) => r.json())
      .then((data) => {
        setProject(data.project ?? null);
        setAutoChecks(Array.isArray(data.checks) ? data.checks : []);
      })
      .catch(() => setProject(null));
    fetch(`/api/projects/${encodeURIComponent(projectId)}/workspace`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.files) setFiles(data.files);
      })
      .catch(() => undefined);
  }, [projectId]);

  const progress: ProjectProgressView | undefined = state?.projects[projectId];

  // Copy saved values into the form once per project. Later saves from other
  // fields must not overwrite edits that are not saved yet.
  const seededFor = useRef<string | null>(null);
  useEffect(() => {
    if (!progress || seededFor.current === projectId) return;
    seededFor.current = projectId;
    setRepo(progress.repoUrl);
    setNotes(progress.notes);
    setChecks(progress.evaluation);
  }, [projectId, progress]);

  if (!state || !project) return <PageLoader />;
  if (!project || !progress) {
    return (
      <div className="card p-8 text-center">
        <h1 className="text-lg font-semibold">Project not found</h1>
        <Link href="/projects" className="btn-primary mt-4">All projects</Link>
      </div>
    );
  }

  const meta = LEVELS.find((l) => l.id === project.level);
  const missing = project.requires.filter((r) => !state.lessons[r]?.completed);
  const msDone = progress.milestones.length;
  const reqDone = progress.requirements.length;

  const act = async (action: string, extra: Record<string, unknown> = {}) => {
    setBusy(action);
    setMessage(null);
    const r = await post(`/api/projects/${projectId}`, { action, ...extra });
    setBusy(null);
    const res = r.data?.result as { message?: string; xp?: number } | undefined;
    if (!r.ok) {
      setMessage(r.error ?? "Could not save.");
      toast(r.error ?? "Could not save.", "error");
      return;
    }
    if (res?.message) setMessage(res.message);
    if (res?.xp && res.xp > 0) toast(`+${res.xp} XP`, "xp");
  };

  if (missing.length > 0) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Link href="/projects" className="link inline-flex items-center gap-1 text-sm"><ArrowLeft size={14} /> Projects</Link>
        <div className="card p-8 text-center">
          <Lock size={28} className="mx-auto text-muted" />
          <h1 className="mt-3 text-xl font-bold">{project.title} is locked</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">This project relies on skills from these lessons. Complete them first so you can build it with understanding, not guesswork.</p>
          <div className="mt-4 space-y-2">
            {missing.map((m) => (
              <Link key={m} href={`/learn/${m}`} className="btn-soft mx-auto flex w-full max-w-sm justify-between text-sm">
                <span>{state.catalog.lessons.find((l) => l.id === m)?.title ?? m}</span>
                <span className="text-xs text-muted">Open lesson</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const readOnlyDone = progress.status === "completed";

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/projects" className="link inline-flex items-center gap-1 text-sm"><ArrowLeft size={14} /> Projects</Link>
        <span className="text-xs text-muted">Level {project.level}{meta ? ` · ${meta.title}` : ""} · {project.kind === "capstone" ? "Capstone project" : "Level project"}</span>
      </div>

      <header className="card p-5">
        <div className="flex flex-wrap items-center gap-2">
          {project.kind === "capstone" ? <Pill tone="accent2"><Rocket size={11} /> Capstone</Pill> : <Pill tone="accent">Level {project.level}</Pill>}
          {progress.status === "completed" ? <Pill tone="success"><Check size={11} /> Completed</Pill> : progress.status === "in_progress" ? <Pill tone="gold">In progress</Pill> : <Pill tone="muted">Not started</Pill>}
          <Pill tone="gold">+{project.xp} XP</Pill>
        </div>
        <h1 className="mt-2 text-2xl font-bold">{project.title}</h1>
        <p className="mt-1 text-sm text-muted">{project.tagline}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.skills.map((s) => <span key={s} className="chip">{s}</span>)}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div>
            <div className="mb-1 flex justify-between text-[11px] text-muted"><span>Milestones</span><span>{msDone}/{project.milestones.length}</span></div>
            <ProgressBar value={(msDone / Math.max(1, project.milestones.length)) * 100} tone={readOnlyDone ? "success" : "accent"} />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-[11px] text-muted"><span>Requirements verified</span><span>{reqDone}/{project.requirements.length}</span></div>
            <ProgressBar value={(reqDone / Math.max(1, project.requirements.length)) * 100} tone={readOnlyDone ? "success" : "accent"} />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-[11px] text-muted"><span>Evaluation</span><span>{readOnlyDone ? `${progress.score}%` : `${checks.length}/${project.evaluation.length} checked`}</span></div>
            <ProgressBar value={(checks.length / Math.max(1, project.evaluation.length)) * 100} tone={readOnlyDone ? "success" : "gold"} />
          </div>
        </div>
        {readOnlyDone && (
          <div className="mt-4 rounded-xl border border-success/40 bg-success/10 p-3 text-sm">
            <strong>Project completed.</strong> Evaluation score {progress.score}%. {progress.repoUrl ? <>Repository: <a className="link break-all" href={progress.repoUrl} target="_blank" rel="noreferrer">{progress.repoUrl}</a></> : "Add a GitHub link below so employers and the career report can see the evidence."}
          </div>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
          <span>~{project.hours} hours · difficulty {"★".repeat(project.difficulty)}{"☆".repeat(5 - project.difficulty)}</span>
          {project.starterHint && <span className="text-muted">· Starter hint: {project.starterHint}</span>}
        </div>
      </header>

      {message && <div className="rounded-xl border border-accent/40 bg-accent/10 p-3 text-sm" role="status"><RichText text={message} /></div>}

      <section className="card p-5">
        <h2 className="font-bold">Project workspace</h2>
        <p className="mt-1 text-sm text-muted">Write the project here. Automated checks run on the server against your files. Practice running Python still happens in your browser in lessons and the Code Lab.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {Object.keys(files).map((name) => (
            <button key={name} type="button" onClick={() => setActiveFile(name)} className={activeFile === name ? "btn-primary text-xs" : "btn-soft text-xs"}>{name}</button>
          ))}
        </div>
        <div className="mt-3">
          <CodeEditor value={files[activeFile] ?? ""} onChange={(value) => setFiles((prev) => ({ ...prev, [activeFile]: value }))} ariaLabel={`Edit ${activeFile}`} />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn-soft text-sm" onClick={async () => {
            await fetch(`/api/projects/${projectId}/workspace`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ files }) });
            toast("Workspace saved.", "success");
          }}>Save files</button>
          <button type="button" className="btn-primary text-sm" onClick={async () => {
            setBusy("check");
            const res = await fetch(`/api/projects/${projectId}/workspace`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ files, check: true }) });
            const data = await res.json().catch(() => ({}));
            setBusy(null);
            setCheckResults(Array.isArray(data.results) ? data.results : []);
            setMessage(data.message ?? (res.ok ? "Checks finished." : data.error));
          }}>{busy === "check" ? "Checking…" : "Run automated checks"}</button>
        </div>
        <ul className="mt-3 space-y-1 text-sm">
          {(checkResults.length ? checkResults : autoChecks.map((c) => ({ ...c, passed: false, message: "" }))).map((c) => (
            <li key={c.id} className={c.passed ? "text-success" : "text-muted"}>{c.passed ? "Passed" : "Check"}: {c.title}{c.message ? ` — ${c.message}` : ""}</li>
          ))}
        </ul>
      </section>

      <section className="card p-5">
        <h2 className="flex items-center gap-2 font-bold"><FileText size={16} className="text-accent" /> The brief</h2>
        <RichText text={project.brief} className="mt-2 text-sm text-fg/90" />
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface2/40 p-3">
            <h3 className="text-sm font-semibold">Planning</h3>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm text-muted">
              {project.planning.map((x, i) => <li key={i}><RichText text={x} className="[&_p]:inline" /></li>)}
            </ul>
          </div>
          <div className="rounded-xl border border-line bg-surface2/40 p-3">
            <h3 className="text-sm font-semibold">Architecture</h3>
            <RichText text={project.architecture} className="mt-1.5 text-sm text-muted" />
          </div>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="flex items-center gap-2 font-bold"><ListChecks size={16} className="text-accent" /> Requirements — verify each one works</h2>
        <p className="mt-1 text-xs text-muted">Tick a requirement only when the feature works and you have tried it. Honest self-checking is the point.</p>
        <div className="mt-3 space-y-2">
          {project.requirements.map((req, i) => {
            const done = progress.requirements.includes(i);
            return (
              <label key={i} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition ${done ? "border-success/40 bg-success/5" : "border-line bg-surface2/40 hover:border-accent/40"}`}>
                <input type="checkbox" className="mt-1 accent-[var(--accent)]" checked={done} disabled={busy !== null} onChange={() => act("toggle_requirement", { index: i })} />
                <RichText text={req} className={done ? "text-muted line-through decoration-muted/50" : ""} />
              </label>
            );
          })}
        </div>
      </section>

      <section className="card p-5">
        <h2 className="flex items-center gap-2 font-bold"><Milestone size={16} className="text-accent" /> Development milestones</h2>
        <p className="mt-1 text-xs text-muted">Finish milestones in order. Each one awards +8 XP the first time — small steps keep momentum.</p>
        <div className="mt-3 space-y-2">
          {project.milestones.map((m, i) => {
            const done = progress.milestones.includes(m.id);
            return (
              <label key={m.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition ${done ? "border-success/40 bg-success/5" : "border-line bg-surface2/40 hover:border-accent/40"}`}>
                <input type="checkbox" className="mt-1 accent-[var(--accent)]" checked={done} disabled={busy !== null} onChange={() => act("toggle_milestone", { milestoneId: m.id })} />
                <div>
                  <div className={`font-medium ${done ? "text-muted line-through decoration-muted/50" : ""}`}>{i + 1}. {m.title}</div>
                  {m.detail && <RichText text={m.detail} className="mt-0.5 text-xs text-muted" />}
                </div>
              </label>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {[
          { title: "Testing", icon: <FlaskConical size={15} className="text-accent" />, items: project.testing },
          { title: "Debugging", icon: <Bug size={15} className="text-danger" />, items: project.debugging },
          { title: "Documentation", icon: <FileText size={15} className="text-accent2" />, items: project.docs },
          { title: "Git & GitHub", icon: <GitBranch size={15} className="text-gold" />, items: project.github },
        ].map((block) => (
          <div key={block.title} className="card p-4">
            <h3 className="flex items-center gap-2 text-sm font-bold">{block.icon} {block.title}</h3>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-muted">
              {block.items.map((x, i) => <li key={i}><RichText text={x} className="[&_p]:inline" /></li>)}
            </ul>
          </div>
        ))}
      </section>

      <section className="card p-5">
        <h2 className="flex items-center gap-2 font-bold"><GitBranch size={16} className="text-gold" /> Publish &amp; reflect</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="repo">GitHub repository link</label>
            <div className="flex gap-2">
              <input id="repo" className="input" value={repo} onChange={(e) => setRepo(e.target.value)} placeholder="https://github.com/you/project" type="url" />
              <button type="button" onClick={() => act("set_repo", { repoUrl: repo })} disabled={busy !== null} className="btn-soft shrink-0 text-sm">
                <Save size={14} /> Save
              </button>
            </div>
            <p className="mt-1.5 text-xs text-muted">A published repository with a README is what employers can actually check. {repo && /^https?:\/\//.test(repo) && <a href={repo} target="_blank" rel="noreferrer" className="link">Open <ExternalLink size={11} className="inline" /></a>}</p>
          </div>
          <div>
            <label className="label" htmlFor="notes">Reflection notes (required to complete: 20+ characters)</label>
            <textarea id="notes" className="input min-h-[94px]" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What you built, the hardest bug, what you would improve next…" />
            <button type="button" onClick={() => act("set_notes", { notes })} disabled={busy !== null} className="btn-soft mt-2 text-sm">
              <Save size={14} /> Save notes
            </button>
          </div>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="flex items-center gap-2 font-bold"><ClipboardCheck size={16} className="text-success" /> Final evaluation</h2>
        <p className="mt-1 text-xs text-muted">
          Check only what is genuinely true. To complete the project you need: all milestones done, all requirements verified, notes of 20+ characters, and at least 75% of these criteria checked.
        </p>
        <div className="mt-3 space-y-2">
          {project.evaluation.map((c) => {
            const checked = checks.includes(c.id);
            return (
              <label key={c.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition ${checked ? "border-success/40 bg-success/5" : "border-line bg-surface2/40 hover:border-accent/40"}`}>
                <input
                  type="checkbox"
                  className="mt-1 accent-[var(--accent)]"
                  checked={checked}
                  onChange={() => setChecks((prev) => (prev.includes(c.id) ? prev.filter((x) => x !== c.id) : [...prev, c.id]))}
                />
                <div>
                  <span className="font-medium">{c.label}</span>
                  {c.detail && <div className="text-xs text-muted">{c.detail}</div>}
                </div>
              </label>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={async () => {
              await act("evaluate", { criteria: checks });
              toast(readOnlyDone ? "Evaluation updated." : "Evaluation saved.", "info");
            }}
            disabled={busy !== null}
            className="btn-primary"
          >
            {readOnlyDone ? "Update evaluation" : "Evaluate & submit project"}
          </button>
          <Link href="/projects" className="btn-ghost">All projects</Link>
        </div>
        {!readOnlyDone && (
          <ul className="mt-3 space-y-1 text-xs text-muted">
            <li>{msDone === project.milestones.length ? "✓" : "•"} Milestones: {msDone}/{project.milestones.length}</li>
            <li>{reqDone === project.requirements.length ? "✓" : "•"} Requirements verified: {reqDone}/{project.requirements.length}</li>
            <li>{notes.trim().length >= 20 ? "✓" : "•"} Reflection notes: {notes.trim().length}/20 characters</li>
            <li>{checks.length >= Math.ceil(project.evaluation.length * 0.75) ? "✓" : "•"} Evaluation criteria checked: {checks.length}/{Math.ceil(project.evaluation.length * 0.75)} needed</li>
          </ul>
        )}
      </section>
    </div>
  );
}
