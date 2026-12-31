import { ArrowUpRight } from "lucide-react";
import { PYFORGE_URL } from "./project";

export function AboutHeader() {
  return (
    <header className="border-b border-about-line">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
        <span className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
          <span aria-hidden="true" className="size-3 rounded-sm bg-about-brand" />
          Pyforge
        </span>
        <a
          href={PYFORGE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm font-medium text-about-fg underline decoration-about-brand decoration-2 underline-offset-4 transition-colors hover:decoration-about-fg"
        >
          Open Pyforge
          <ArrowUpRight aria-hidden="true" className="size-4" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </header>
  );
}
