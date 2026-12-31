"use client";

import { useCallback, useEffect, useState } from "react";
import { Play, RotateCcw, Save, Trash2, FileCode2, Plus, Info } from "lucide-react";
import { useApp } from "@/components/app-context";
import { PageLoader, Spinner, timeAgo } from "@/components/ui";
import CodeEditor from "@/components/code-editor";
import { getRunner, type RunResult } from "@/lib/runner";

const TEMPLATES: { name: string; code: string }[] = [
  {
    name: "FizzBuzz",
    code: `for n in range(1, 21):\n    if n % 15 == 0:\n        print("FizzBuzz")\n    elif n % 3 == 0:\n        print("Fizz")\n    elif n % 5 == 0:\n        print("Buzz")\n    else:\n        print(n)\n`,
  },
  {
    name: "Input + loop",
    code: `# Type several numbers in the input box, one per line\nimport sys\ntotal = 0\nfor line in sys.stdin:\n    line = line.strip()\n    if line:\n        total += int(line)\nprint(f"Sum: {total}")\n`,
  },
  {
    name: "Word frequency",
    code: `text = "the quick brown fox jumps over the lazy dog the end"\ncounts = {}\nfor word in text.split():\n    counts[word] = counts.get(word, 0) + 1\n\nfor word, n in sorted(counts.items(), key=lambda kv: (-kv[1], kv[0])):\n    print(f"{word}: {n}")\n`,
  },
  {
    name: "Exceptions + functions",
    code: `def safe_divide(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return None\n\nfor pair in [(10, 2), (5, 0), (9, 3)]:\n    print(pair, "->", safe_divide(*pair))\n`,
  },
];

type Snippet = { id: string; title: string; code: string; updatedAt: number };

export default function LabPage() {
  const { state, toast } = useApp();
  const [code, setCode] = useState(TEMPLATES[0].code);
  const [stdin, setStdin] = useState("3\n4\n5\n");
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [pyLoading, setPyLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [saving, setSaving] = useState(false);
  const [draftLoaded, setDraftLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pf:lab");
      if (saved) {
        const p = JSON.parse(saved) as { code?: string; stdin?: string; title?: string };
        if (typeof p.code === "string") setCode(p.code);
        if (typeof p.stdin === "string") setStdin(p.stdin);
        if (typeof p.title === "string") setTitle(p.title);
      }
    } catch {
      // ignore
    }
    const unsub = getRunner().onStatus((s) => setPyLoading(s === "loading"));
    setDraftLoaded(true);
    return unsub;
  }, []);

  useEffect(() => {
    // Wait until the saved draft has been read, so defaults never overwrite it.
    if (!draftLoaded) return;
    try {
      localStorage.setItem("pf:lab", JSON.stringify({ code, stdin, title }));
    } catch {
      // ignore
    }
  }, [draftLoaded, code, stdin, title]);

  const loadSnippets = useCallback(async () => {
    try {
      const res = await fetch("/api/snippets", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setSnippets(Array.isArray(data.snippets) ? data.snippets : []);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadSnippets();
  }, [loadSnippets]);

  if (!state) return <PageLoader />;

  const run = async () => {
    if (running) return;
    setRunning(true);
    const r = await getRunner().run(code, "run", [], stdin);
    setResult(r);
    setRunning(false);
  };

  const save = async () => {
    if (saving) return;
    if (!title.trim()) {
      toast("Give the snippet a title first.", "error");
      return;
    }
    setSaving(true);
    const r = await fetch("/api/snippets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: activeId ?? undefined, title: title.trim(), code }),
    });
    const data = await resJson(r);
    setSaving(false);
    if (!r.ok) {
      toast(String(data.error ?? "Could not save the snippet."), "error");
      return;
    }
    const sn = data.snippet as Snippet;
    setActiveId(sn.id);
    setSnippets((prev) => [sn, ...prev.filter((s) => s.id !== sn.id)]);
    toast("Snippet saved.", "success");
  };

  const remove = async (id: string) => {
    const r = await fetch(`/api/snippets?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!r.ok) {
      toast("Could not delete the snippet.", "error");
      return;
    }
    setSnippets((prev) => prev.filter((s) => s.id !== id));
    if (activeId === id) setActiveId(null);
    toast("Snippet deleted.", "info");
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Code Lab</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">
          A scratchpad with the same real Python runtime used in lessons. Experiment freely, run code, and save snippets to your account. Experiments here do not award XP — XP comes from lessons, quests, projects, and reviews.
        </p>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-line bg-surface2/50 p-3 text-xs text-muted">
        <Info size={14} className="mt-0.5 shrink-0 text-accent" />
        <span>CPython runs locally in your browser through WebAssembly. The Python standard library is available. Third-party packages such as NumPy or Pandas are not preinstalled in the browser runtime; lessons that cover them explain the concepts and the patterns you would use in a normal Python environment.</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">Templates:</span>
            {TEMPLATES.map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() => {
                  setCode(t.code);
                  setResult(null);
                  setTitle(t.name);
                  setActiveId(null);
                }}
                className="chip transition hover:border-accent/60 hover:text-accent"
              >
                {t.name}
              </button>
            ))}
          </div>
          <CodeEditor value={code} onChange={setCode} minHeight="320px" ariaLabel="Code Lab editor" />
          <div>
            <label className="label" htmlFor="lab-stdin">Program input (stdin) — one value per line</label>
            <textarea id="lab-stdin" value={stdin} onChange={(e) => setStdin(e.target.value)} rows={3} className="input font-mono text-sm" spellCheck={false} placeholder="Values read by input()" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={run} disabled={running} className="btn-primary">
              <Play size={15} /> {running ? "Running…" : "Run code"}
            </button>
            <button
              type="button"
              onClick={() => {
                setCode("");
                setResult(null);
              }}
              className="btn-ghost"
            >
              <RotateCcw size={15} /> Clear editor
            </button>
            {(running || pyLoading) && <Spinner label={pyLoading ? "Loading Python runtime…" : "Running Python…"} />}
          </div>

          {result && (
            <div className="rounded-xl border border-line bg-[#0d1117] p-4 text-sm text-[#e6edf3]">
              <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-wide text-[#8b949e]">
                <span>Output</span>
                <span>{result.fatal ? "stopped" : result.timeout ? "timed out" : `${result.ms} ms`}</span>
              </div>
              {result.fatal ? (
                <pre className="whitespace-pre-wrap font-mono text-[#f0883e]">{result.fatal}</pre>
              ) : (
                <>
                  {result.stdout ? (
                    <pre className="whitespace-pre-wrap font-mono text-[13px]">{result.stdout}</pre>
                  ) : (
                    !result.error && <pre className="font-mono text-xs text-[#8b949e]">(program finished with no output)</pre>
                  )}
                  {result.error && (
                    <pre className="mt-2 whitespace-pre-wrap font-mono text-[13px] text-[#f85149]">
                      {result.error.text}
                      {result.error.line ? `\n  → line ${result.error.line}` : ""}
                    </pre>
                  )}
                  {result.error && (
                    <p className="mt-2 text-xs text-[#8b949e]">Tip: the Run error includes the line number in your code. Open the Tutor and ask “Why isn't my code working?” with this error.</p>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="card p-4">
            <h2 className="flex items-center gap-2 text-sm font-bold"><Save size={15} className="text-accent" /> Save this snippet</h2>
            <label className="label mt-3" htmlFor="snippet-title">Title</label>
            <input id="snippet-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Loop practice" maxLength={80} />
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={save} disabled={saving} className="btn-primary text-sm">
                {saving ? "Saving…" : activeId ? "Update snippet" : "Save new snippet"}
              </button>
              {activeId && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveId(null);
                    setTitle("");
                  }}
                  className="btn-ghost text-sm"
                >
                  <Plus size={14} /> New
                </button>
              )}
            </div>
            <p className="mt-2 text-[11px] text-muted">Snippets are stored on your account (up to 50), so they follow you across devices.</p>
          </div>

          <div className="card p-4">
            <h2 className="flex items-center gap-2 text-sm font-bold"><FileCode2 size={15} className="text-accent2" /> Saved snippets ({snippets.length})</h2>
            {snippets.length === 0 ? (
              <p className="mt-2 text-xs text-muted">No snippets yet. Write something, give it a title, and save it.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {snippets.map((s) => (
                  <li key={s.id} className={`rounded-lg border p-2.5 ${activeId === s.id ? "border-accent/60 bg-accent/5" : "border-line bg-surface2/40"}`}>
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCode(s.code);
                          setTitle(s.title);
                          setActiveId(s.id);
                          setResult(null);
                        }}
                        className="min-w-0 text-left"
                      >
                        <div className="truncate text-sm font-medium hover:text-accent">{s.title}</div>
                        <div className="text-[11px] text-muted">{timeAgo(s.updatedAt)} · {s.code.split("\n").length} lines</div>
                      </button>
                      <button type="button" onClick={() => remove(s.id)} className="btn-ghost rounded-md p-1.5 text-muted hover:text-danger" aria-label={`Delete snippet ${s.title}`}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

async function resJson(r: Response): Promise<Record<string, unknown>> {
  try {
    return (await r.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}
