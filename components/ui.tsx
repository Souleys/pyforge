import React from "react";
import {
  Play, Check, BookOpen, Repeat, Braces, Target, Puzzle, Bug, Folder, Database, Globe, Code2,
  FlaskConical, Swords, Shield, Layers, Flame, Zap, Rocket, Mic, Award, Trophy, Star,
} from "lucide-react";

// ---------------------------------------------------------------- Inline rich text

/** Normalise lesson text that may contain real newlines, literal "\\n" sequences or "[br]".
 *  With preserveEscapes=true (AI tutor text), backslash sequences such as \\n stay literal. */
export function normaliseText(text: string, preserveEscapes = false): string {
  const base = String(text ?? "").replace(/\r\n/g, "\n");
  if (preserveEscapes) return base;
  return base
    .replace(/\\n/g, "\n")
    .replace(/\[br\]/gi, "\n");
}

function renderInline(line: string, keyBase: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index));
    const token = m[0];
    if (token.startsWith("**")) out.push(<strong key={`${keyBase}-b${i++}`} className="font-semibold text-fg">{token.slice(2, -2)}</strong>);
    else out.push(<code key={`${keyBase}-c${i++}`} className="code-inline">{token.slice(1, -1)}</code>);
    last = m.index + token.length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

/** Renders the lightweight formatting used across curriculum content. */
export function RichText({ text, className = "", preserveEscapes = false }: { text: string; className?: string; preserveEscapes?: boolean }) {
  const norm = normaliseText(text, preserveEscapes);
  const blocks = norm.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className={`space-y-2 ${className}`}>
      {blocks.map((block, bi) => {
        const lines = block.split("\n");
        const isList = lines.every((l) => /^\s*([-*]|\d+\.)\s+/.test(l));
        if (isList) {
          const ordered = /^\s*\d+\.\s+/.test(lines[0]);
          const items = lines.map((l, li) => {
            const content = l.replace(/^\s*([-*]|\d+\.)\s+/, "");
            const parts = renderInline(content, `l${bi}-${li}`);
            return ordered ? <li key={li}>{parts}</li> : <li key={li}>{parts}</li>;
          });
          return ordered ? (
            <ol key={bi} className="list-decimal space-y-1 pl-5">{items}</ol>
          ) : (
            <ul key={bi} className="list-disc space-y-1 pl-5">{items}</ul>
          );
        }
        return (
          <p key={bi} className="leading-relaxed">
            {lines.map((l, li) => (
              <React.Fragment key={li}>
                {li > 0 && <br />}
                {renderInline(l, `p${bi}-${li}`)}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------- Icons

const ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  play: Play, check: Check, book: BookOpen, repeat: Repeat, function: Braces, target: Target, puzzle: Puzzle,
  bug: Bug, folder: Folder, database: Database, globe: Globe, github: Code2, flask: FlaskConical, swords: Swords,
  shield: Shield, layers: Layers, flame: Flame, zap: Zap, rocket: Rocket, mic: Mic, award: Award, trophy: Trophy,
};

export function AchIcon({ name, size = 18, className = "" }: { name: string; size?: number; className?: string }) {
  const Cmp = ICONS[name] ?? Star;
  return <Cmp size={size} className={className} />;
}

// ---------------------------------------------------------------- Small UI pieces

export function ProgressBar({ value, className = "", tone = "accent" }: { value: number; className?: string; tone?: "accent" | "accent2" | "gold" | "success" | "danger" }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  const bg = tone === "gold" ? "bg-gold" : tone === "success" ? "bg-success" : tone === "danger" ? "bg-danger" : tone === "accent2" ? "bg-accent2" : "bg-accent";
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-surface2 ${className}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full ${bg} transition-[width] duration-500`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 text-sm text-muted">
      <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-line border-t-accent" aria-hidden />
      {label && <span>{label}</span>}
    </div>
  );
}

export function PageLoader({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Spinner label={label} />
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="py-8 text-center">
      <h3 className="text-base font-semibold">{title}</h3>
      {children && <div className="mx-auto mt-2 max-w-md text-sm text-muted">{children}</div>}
    </div>
  );
}

export function PageHeader({ title, children, action }: { title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="page-title">{title}</h1>
        {children ? <div className="page-lead">{children}</div> : null}
      </div>
      {action}
    </header>
  );
}

export function Pill({ children, tone = "default", className = "" }: { children: React.ReactNode; tone?: "default" | "accent" | "accent2" | "gold" | "success" | "danger" | "muted"; className?: string }) {
  const tones: Record<string, string> = {
    default: "bg-surface2 text-fg",
    accent: "bg-accent/15 text-accent",
    accent2: "bg-accent2/15 text-accent2",
    gold: "bg-gold/15 text-gold",
    success: "bg-success/15 text-success",
    danger: "bg-danger/15 text-danger",
    muted: "bg-transparent text-muted",
  };
  return <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${tones[tone]} ${className}`}>{children}</span>;
}

export function fmtMinutes(total: number): string {
  if (total < 60) return `${total} min`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function timeAgo(ms: number | null | undefined): string {
  if (!ms) return "—";
  const diff = Date.now() - ms;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(ms).toLocaleDateString();
}

export function dueLabel(dueAt: number): string {
  const diff = dueAt - Date.now();
  if (diff <= 0) return "Due now";
  const hours = Math.ceil(diff / 3600000);
  if (hours < 24) return `Due in ${hours}h`;
  return `Due in ${Math.ceil(hours / 24)}d`;
}
