"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { RichText } from "./ui";

/**
 * Text placed on the clipboard for a tutor message: the message exactly as
 * written, so backslash escapes such as \n stay two visible characters instead
 * of becoming real newlines (same text the escape-preserving view shows).
 */
export function clipboardText(content: string): string {
  return content;
}

/** Small Copy button with a "Copied" state and a plain note when copy is blocked. */
export function CopyButton({ text, label = "Copy tutor reply" }: { text: string; label?: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "denied">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const copy = async () => {
    try {
      if (typeof navigator === "undefined" || !navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
        throw new Error("Clipboard is not available");
      }
      await navigator.clipboard.writeText(clipboardText(text));
      setStatus("copied");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("denied");
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={copy}
        title={label}
        aria-label={status === "copied" ? `${label}: copied` : label}
        className="inline-flex items-center gap-1 rounded-md border border-line bg-surface2/50 px-1.5 py-0.5 text-[11px] font-medium text-muted transition hover:border-accent/50 hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
      >
        {status === "copied" ? <Check size={11} /> : <Copy size={11} />}
        <span>{status === "copied" ? "Copied" : "Copy"}</span>
      </button>
      {status === "denied" && (
        <span role="status" className="text-[11px] text-muted">
          Copy is not allowed in this browser.
        </span>
      )}
    </div>
  );
}

/**
 * Renders one tutor reply: fenced code blocks keep their exact text (including
 * backslash escapes such as \n), and the remaining prose uses RichText in
 * escape-preserving mode so `\n` inside inline code or plain prose stays literal.
 */
export function MessageBody({ content }: { content: string }) {
  const parts: { type: "text" | "code"; text: string }[] = [];
  const re = /```[a-zA-Z]*\n?([\s\S]*?)```/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(content))) {
    if (m.index > last) parts.push({ type: "text", text: content.slice(last, m.index) });
    parts.push({ type: "code", text: m[1].trimEnd() });
    last = m.index + m[0].length;
  }
  if (last < content.length) parts.push({ type: "text", text: content.slice(last) });
  return (
    <>
      {parts.map((p, i) =>
        p.type === "code" ? (
          <pre key={i} className="my-2 overflow-x-auto rounded-lg border border-line bg-[#0d1117] p-3 text-xs text-[#e6edf3]">
            <code>{p.text}</code>
          </pre>
        ) : (
          <RichText key={i} text={p.text} className="text-[13px] text-fg" preserveEscapes />
        )
      )}
    </>
  );
}
