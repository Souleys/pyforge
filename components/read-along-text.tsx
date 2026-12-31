"use client";

import React from "react";
import { normaliseReadAlongInput, splitLineSentences } from "@/lib/readalong";
import { stripForSpeech } from "@/lib/speech";

// These components render the same text and markup as RichText, but every
// sentence is wrapped in a span with data-ra-owner so the speech engine can
// highlight it. Inactive spans look exactly like the plain text.

function renderInlineMd(line: string, keyBase: string): React.ReactNode[] {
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

function SentenceSpans({ line, owner, renderMarkdown, keyBase }: { line: string; owner: string; renderMarkdown: boolean; keyBase: string }) {
  const chunks = splitLineSentences(line);
  return (
    <>
      {chunks.map((chunk, i) => {
        const spoken = stripForSpeech(chunk).trim();
        const inner = renderMarkdown ? renderInlineMd(chunk, `${keyBase}-s${i}`) : chunk;
        if (!spoken) return <React.Fragment key={i}>{inner}</React.Fragment>;
        return (
          <span key={i} data-ra-owner={owner}>
            {inner}
          </span>
        );
      })}
    </>
  );
}

/** Drop-in replacement for RichText that wraps each sentence for read-along highlighting. */
export function ReadAlongRichText({ text, owner, className = "" }: { text: string; owner: string; className?: string }) {
  const norm = normaliseReadAlongInput(text);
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
            return (
              <li key={li}>
                <SentenceSpans line={content} owner={owner} renderMarkdown keyBase={`l${bi}-${li}`} />
              </li>
            );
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
                <SentenceSpans line={l} owner={owner} renderMarkdown keyBase={`p${bi}-${li}`} />
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

/** Inline sentence spans for single-line rich text (lesson title, tagline, block headings). */
export function ReadAlongInline({ text, owner }: { text: string; owner: string }) {
  const line = normaliseReadAlongInput(text).replace(/\s*\n+\s*/g, " ");
  return <SentenceSpans line={line} owner={owner} renderMarkdown keyBase="in" />;
}

/** Plain-text sentence spans for quiz options (keeps the raw option text, no markdown). */
export function ReadAlongPlain({ text, owner }: { text: string; owner: string }) {
  const lines = String(text ?? "").split(/\r?\n/);
  return (
    <>
      {lines.map((line, li) => (
        <React.Fragment key={li}>
          {li > 0 ? " " : null}
          <SentenceSpans line={line} owner={owner} renderMarkdown={false} keyBase={`ln${li}`} />
        </React.Fragment>
      ))}
    </>
  );
}
