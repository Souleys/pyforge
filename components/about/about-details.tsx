import { PYFORGE_AUTHOR, PYFORGE_HOST, PYFORGE_URL } from "./project";

const details = [
  {
    label: "What it is",
    body: "A lightly gamified Python learning course designed to take the user from beginner to career ready.",
  },
  {
    label: "Why it matters",
    body: "With AI becoming so prominent, Python has become even more useful: it is the language AI agents, frameworks, and models are coded in.",
  },
] as const;

export function AboutDetails() {
  return (
    <section aria-label="Project details" className="border-t border-about-line">
      <dl className="mx-auto grid max-w-5xl px-6">
        {details.map((item) => (
          <DetailRow key={item.label} label={item.label}>
            <p className="text-lg leading-relaxed text-pretty">{item.body}</p>
          </DetailRow>
        ))}
        <DetailRow label="Where to see it">
          <a
            href={PYFORGE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-lg font-medium underline decoration-about-brand decoration-2 underline-offset-4 transition-colors hover:decoration-about-fg"
          >
            {PYFORGE_HOST}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </DetailRow>
        <DetailRow label="Who made it" last>
          <p className="text-lg leading-relaxed">{PYFORGE_AUTHOR}</p>
        </DetailRow>
      </dl>
    </section>
  );
}

function DetailRow({
  label,
  children,
  last = false,
}: {
  label: string;
  children: React.ReactNode;
  last?: boolean;
}) {
  return (
    <div
      className={`flex flex-col gap-3 py-10 md:flex-row md:gap-12 ${last ? "" : "border-b border-about-line"}`}
    >
      <dt className="flex items-center gap-2 font-mono text-sm uppercase tracking-wider text-about-muted md:w-56 md:shrink-0 md:items-start md:pt-1.5">
        <span aria-hidden="true" className="size-2 rounded-full bg-about-brand md:mt-1.5" />
        {label}
      </dt>
      <dd className="max-w-2xl">{children}</dd>
    </div>
  );
}
