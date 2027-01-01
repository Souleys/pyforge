import { PYFORGE_AUTHOR } from "./project";

export function AboutHero() {
  return (
    <section aria-labelledby="about-title" className="mx-auto max-w-5xl px-6 pb-16 pt-20 md:pb-24 md:pt-28">
      <p className="font-mono text-sm text-about-muted">A project by {PYFORGE_AUTHOR}</p>
      <h1
        id="about-title"
        className="mt-6 text-6xl font-semibold leading-none tracking-tight text-balance md:text-8xl"
      >
        Py<span className="relative inline-block">
          forge
          <span aria-hidden="true" className="absolute inset-x-0 -bottom-4 h-2 rounded-full bg-about-brand md:-bottom-6 md:h-3" />
        </span>
      </h1>
      <p className="mt-10 max-w-2xl text-xl leading-relaxed text-pretty md:text-2xl">
        A lightly gamified Python learning course designed to take you from beginner to career ready.
      </p>
    </section>
  );
}
