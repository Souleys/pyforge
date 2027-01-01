import { ArrowUpRight } from "lucide-react";
import { PYFORGE_HOST, PYFORGE_URL } from "./project";

export function AboutCta() {
  return (
    <section aria-labelledby="cta-title" className="bg-about-brand text-about-fg">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-16 md:flex-row md:items-end md:justify-between md:py-20">
        <div className="flex flex-col gap-3">
          <h2 id="cta-title" className="text-4xl font-semibold tracking-tight text-balance md:text-5xl">
            See Pyforge for yourself.
          </h2>
          <p className="font-mono text-sm">{PYFORGE_HOST}</p>
        </div>
        <a
          href={PYFORGE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-about-fg px-6 py-3 text-base font-semibold text-about-bg transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-about-fg md:self-auto"
        >
          Visit the course
          <ArrowUpRight aria-hidden="true" className="size-5" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </section>
  );
}
