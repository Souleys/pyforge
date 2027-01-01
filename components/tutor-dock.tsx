"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bot, Send, X, AlertTriangle } from "lucide-react";
import { useApp } from "./app-context";
import { Spinner } from "./ui";
import { MessageBody, CopyButton } from "./tutor-message";
import ReadAloudButton from "./read-aloud";
import { tutorRaScript } from "@/lib/kokoro";

type Msg = { role: "user" | "assistant"; content: string; label?: string; notice?: string };

const STYLES: { id: string; label: string; ask: string }[] = [
  { id: "simple", label: "Simple", ask: "Explain this again in the simplest possible words, like I am completely new." },
  { id: "analogy", label: "Analogy", ask: "Explain this with a real-world analogy." },
  { id: "step", label: "Step-by-step", ask: "Break this down step by step in small pieces." },
  { id: "technical", label: "Technical", ask: "Give me the precise technical explanation now that I know the basics." },
  { id: "examples", label: "More examples", ask: "Show me another worked example with an explanation." },
];

const QUICK = [
  "I don't understand this",
  "Why isn't my code working?",
  "Give me a hint without telling me the answer",
  "How would this be used in a real job?",
];

export default function TutorDock() {
  const { tutor, toast } = useApp();
  const { context, open, setOpen, configured, setConfigured } = tutor;
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [hintCursor, setHintCursor] = useState(0);
  // Server-reported mode (for example "Gemini · gemini-3.5-flash-lite").
  const [tutorModeLabel, setTutorModeLabel] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const ctxKey = `${context.lessonId ?? ""}|${context.exerciseKind ?? ""}|${context.sideId ?? ""}|${context.bossId ?? ""}`;

  // Load history + tutor mode when the panel opens or the lesson context changes.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const url = context.lessonId ? `/api/tutor?lessonId=${encodeURIComponent(context.lessonId)}` : "/api/tutor";
    fetch(url, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setConfigured(Boolean(data.configured));
        setTutorModeLabel(String(data.modeLabel ?? (data.configured ? "AI tutor" : "Built-in tutor · no key")));
        const history = Array.isArray(data.history) ? (data.history as { role: "user" | "assistant"; content: string }[]) : [];
        if (context.lessonId && history.length > 0) {
          setMessages(history.map((h) => ({ role: h.role, content: h.content, label: h.role === "assistant" ? "Earlier answer" : undefined })));
        }
      })
      .catch(() => {
        // ignore
      });
    return () => {
      cancelled = true;
    };
  }, [open, context.lessonId, setConfigured]);

  // Re-read the tutor mode when the window or tab gets focus (for example after
  // saving a key in another tab), so the panel never shows an old cached mode.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const reloadMode = () => {
      fetch("/api/tutor", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (cancelled || !data) return;
          setConfigured(Boolean(data.configured));
          setTutorModeLabel(String(data.modeLabel ?? (data.configured ? "AI tutor" : "Built-in tutor · no key")));
        })
        .catch(() => {
          // ignore
        });
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") reloadMode();
    };
    window.addEventListener("focus", reloadMode);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", reloadMode);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [open, setConfigured]);

  // Reset the conversation when moving to a different exercise/lesson.
  useEffect(() => {
    setMessages([]);
    setHintCursor(0);
  }, [ctxKey]);

  useEffect(() => {
    if (open && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, open, sending]);

  const send = useCallback(
    async (raw: string, style?: string) => {
      const message = raw.trim();
      if (!message || sending) return;
      setInput("");
      setMessages((prev) => [...prev, { role: "user", content: message }]);
      setSending(true);
      try {
        const res = await fetch("/api/tutor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message,
            style: style ?? null,
            lessonId: context.lessonId ?? null,
            exerciseKind: context.exerciseKind ?? null,
            sideId: context.sideId ?? null,
            bossId: context.bossId ?? null,
            code: context.code ?? null,
            lastOutput: context.lastOutput ?? null,
            hintsUsed: Math.max(context.hintsUsed ?? 0, hintCursor),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setMessages((prev) => [...prev, { role: "assistant", content: String(data.error ?? "The tutor could not answer. Please try again.") }]);
          return;
        }
        if (typeof data.hintLevel === "number") setHintCursor(data.hintLevel);
        // The answer response carries the live mode, so the UI upgrades at once
        // even if an earlier GET /api/tutor was cached from before the key was saved.
        setConfigured(data.source === "ai" || Boolean(data.aiConfigured));
        if (typeof data.connectedLabel === "string" && data.connectedLabel) setTutorModeLabel(data.connectedLabel);
        else if (data.source === "ai" && typeof data.modeLabel === "string" && data.modeLabel) setTutorModeLabel(data.modeLabel);
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: String(data.reply ?? ""),
            label:
              typeof data.modeLabel === "string" && data.modeLabel
                ? data.modeLabel
                : data.source === "ai"
                  ? "AI tutor"
                  : "Built-in tutor · no key",
            notice: typeof data.notice === "string" ? data.notice : undefined,
          },
        ]);
      } catch {
        toast("Network error while contacting the tutor.", "error");
      } finally {
        setSending(false);
      }
    },
    [context, hintCursor, sending, setConfigured, configured, toast]
  );

  const modeLabel = tutorModeLabel ?? (configured === null ? "Checking mode…" : configured ? "AI tutor connected" : "Built-in tutor · no key");

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed right-5 z-[60] hidden min-h-11 items-center gap-2 rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-[var(--btn-fg)] shadow-lg transition hover:brightness-110 lg:bottom-5 lg:flex"
          aria-label="Open the AI tutor"
        >
          <Bot size={18} /> Tutor
        </button>
      )}
      {open && (
        <div className="fixed inset-0 z-[60] flex h-dvh w-full flex-col overflow-hidden bg-surface shadow-2xl sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[min(640px,calc(100vh-5rem))] sm:w-[400px] sm:rounded-xl sm:border sm:border-line">
          <div
            className="flex items-center justify-between gap-2 border-b border-line bg-surface2 px-4 pb-3"
            style={{ paddingTop: "calc(0.75rem + env(safe-area-inset-top))" }}
          >
            <div className="flex items-center gap-2">
              <Bot size={18} className="text-accent" />
              <div>
                <div className="text-sm font-semibold">PyForge Tutor</div>
                <div className="text-[11px] text-muted">{modeLabel}</div>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="btn-ghost rounded-lg p-1.5" aria-label="Close the tutor">
              <X size={18} />
            </button>
          </div>
          {configured === false && (
            <div className="flex items-start gap-2 border-b border-line bg-surface2/60 px-4 py-2 text-[11px] text-muted">
              <AlertTriangle size={13} className="mt-0.5 shrink-0 text-gold" />
              <span>
                No AI key is set, so answers come from the built-in rule-based tutor (lesson content + your error output). Add your own key in
                Profile → AI provider key to enable the full AI tutor.
              </span>
            </div>
          )}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
            {messages.length === 0 && (
              <div className="flex min-h-[12rem] flex-col justify-center px-1 py-6 text-[13px] text-muted">
                <p className="font-medium text-fg">Ask me anything about what you are learning.</p>
                <p className="mt-1 max-w-sm">
                  {context.title ? (
                    <>You are working on <span className="font-medium text-fg">{context.title}</span>. I can see your code and your last run output when you open an exercise.</>
                  ) : (
                    <>Open a lesson or exercise and I will know exactly where you are.</>
                  )}
                </p>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex flex-col items-end gap-1" : "flex flex-col items-start gap-1"}>
                <div
                  className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 ${
                    m.role === "user" ? "bg-accent text-[var(--btn-fg)]" : "border border-line bg-surface2/70"
                  }`}
                >
                  {m.role === "assistant" && m.label && <div className="mb-1 text-[10px] font-semibold tracking-wide text-muted">{m.label}</div>}
                  {m.role === "assistant" ? <MessageBody content={m.content} /> : <div className="whitespace-pre-wrap text-[13px]">{m.content}</div>}
                  {m.notice && (
                    <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-gold/40 bg-gold/10 p-2 text-[11px] text-fg">
                      <AlertTriangle size={12} className="mt-0.5 shrink-0 text-gold" /> {m.notice}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <CopyButton text={m.content} label={m.role === "user" ? "Copy your message" : "Copy tutor reply"} />
                  {m.role === "assistant" && tutorRaScript(m.content).length > 0 && (
                    <ReadAloudButton id={`tutor-${i}`} script={tutorRaScript(m.content)} what="this tutor reply" />
                  )}
                </div>
              </div>
            ))}
            {sending && <Spinner label="Thinking…" />}
          </div>
          <div className="border-t border-line px-3 pt-2" style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {STYLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => send(s.ask, s.id)}
                  disabled={sending}
                  className="chip transition hover:border-accent/60 hover:text-accent disabled:opacity-50"
                  title={s.ask}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {QUICK.filter((q) => context.exerciseKind || q !== QUICK[2]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => send(q)}
                  disabled={sending}
                  className="rounded-lg border border-line bg-surface2 px-2 py-1 text-[11px] text-muted transition hover:text-fg disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
            <form
              className="flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="input min-w-0 flex-1 text-[13px]"
                placeholder="Ask the tutor…"
                aria-label="Message the tutor"
                maxLength={2000}
              />
              <button type="submit" className="btn-primary rounded-xl p-2.5" disabled={sending || !input.trim()} aria-label="Send message">
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
