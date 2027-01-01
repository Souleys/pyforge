import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { LEVELS, ALL_LESSONS, PROJECTS, BOSSES } from "@/lib/curriculum";
import { RANKS } from "@/lib/gamification";

export default async function LandingPage() {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");

  const features = [
    {
      title: "Scaffolded lessons that actually teach",
      body: "Every lesson follows the same seven stages: Explain, Demonstrate, Guided practice, Independent practice, Knowledge check, Reinforcement, and Progression. No concept is introduced without connecting it to what you already know.",
    },
    {
      title: "Real Python, right in your browser",
      body: "Code runs on a real CPython interpreter (WebAssembly) inside an isolated worker. You get real output, real error messages with line numbers, and automatic checks against visible and hidden test cases.",
    },
    {
      title: "A tutor that knows where you are",
      body: "Ask for a simpler explanation, an analogy, a step-by-step breakdown, another example, or a hint that does not give away the answer. The tutor sees your current lesson, your code, and your last error output.",
    },
    {
      title: "Mastery gates, not click-through",
      body: "You unlock the next lesson only after solving the guided and independent exercises and passing the knowledge check at 70% or higher. XP rewards solving on your own far more than copying answers.",
    },
    {
      title: "Gamification with substance",
      body: "XP, ten ranks, achievements, daily and weekly quests, boss assessments that mix several concepts, and a progression map. The game motivates the work; it never replaces it.",
    },
    {
      title: "Portfolio and career evidence",
      body: "Build level projects and seven full capstones, publish them on GitHub, practise mock technical interviews, and generate a career-readiness report based on demonstrated competency — never on lessons clicked.",
    },
  ];

  return (
    <div className="min-h-screen bg-bg text-fg">
      <header className="mx-auto flex max-w-[70rem] items-center justify-between gap-3 px-5 py-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/15 font-mono text-xs font-bold text-accent">Py</span>
          <span className="text-base font-semibold">PyForge</span>
        </div>
        <nav className="flex items-center gap-2">
          <Link href="/login" className="btn-ghost whitespace-nowrap">Sign in</Link>
          <Link href="/register" className="btn-primary whitespace-nowrap">Start learning</Link>
        </nav>
      </header>

      <main className="mx-auto max-w-[70rem] px-5 pb-20">
        <section className="max-w-3xl py-12 sm:py-16">
          <h1 className="text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl" style={{ textWrap: "balance" }}>
            Learn Python properly. Prove it with <span className="text-accent">real code</span>, real projects, and real interviews.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            PyForge is a complete programming school: {ALL_LESSONS.length} interactive lessons across {LEVELS.length} stages, {PROJECTS.length} projects, {BOSSES.length} boss assessments, real Python execution, an always-available tutor, and a career-readiness report based only on demonstrated evidence.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href="/register" className="btn-primary px-5 py-3 text-base">Create your free account</Link>
            <Link href="/login" className="btn-ghost px-5 py-3 text-base">I already have an account</Link>
          </div>
          <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-4 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-muted">Lessons</dt>
              <dd className="mt-1 text-lg font-semibold">{ALL_LESSONS.length}</dd>
            </div>
            <div>
              <dt className="text-muted">Projects</dt>
              <dd className="mt-1 text-lg font-semibold">{PROJECTS.length}</dd>
            </div>
            <div>
              <dt className="text-muted">Ranks</dt>
              <dd className="mt-1 text-lg font-semibold">10</dd>
            </div>
            <div>
              <dt className="text-muted">Runtime</dt>
              <dd className="mt-1 text-lg font-semibold">CPython</dd>
            </div>
          </dl>
        </section>

        <section className="border-t border-line/80 py-12">
          <h2 className="text-xl font-semibold tracking-tight">What you get</h2>
          <div className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-2">
            {features.map((f) => (
              <div key={f.title}>
                <h3 className="text-base font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-line/80 py-12">
          <h2 className="text-xl font-semibold tracking-tight">The path from zero to career-ready</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Each stage builds on the last. You cannot skip ahead simply by clicking: exercises and assessments decide when the next concept unlocks.
          </p>
          <ol className="mt-6 divide-y divide-line/80">
            {LEVELS.map((lv) => (
              <li key={lv.id} className="flex items-start gap-4 py-3.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-semibold" style={{ backgroundColor: lv.color + "22", color: lv.color }}>
                  {lv.id}
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold">{lv.title}</h3>
                  <p className="mt-0.5 text-sm text-muted">{lv.subtitle}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid gap-10 border-t border-line/80 py-12 lg:grid-cols-2">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">How the teaching works</h2>
            <ol className="mt-4 space-y-3 text-sm text-muted">
              <li><strong className="text-fg">1. Explain</strong> — what the idea is, why it exists, and how it connects to what you already know.</li>
              <li><strong className="text-fg">2. Demonstrate</strong> — runnable examples with line-by-line walkthroughs, common mistakes, and ways to improve.</li>
              <li><strong className="text-fg">3. Guided practice</strong> — a small task with progressive hints.</li>
              <li><strong className="text-fg">4. Independent practice</strong> — a problem you solve on your own, with hidden checks.</li>
              <li><strong className="text-fg">5. Knowledge check</strong> — predict output, find bugs, and write short answers.</li>
              <li><strong className="text-fg">6. Reinforcement</strong> — an easier exercise, a new analogy, and smaller steps whenever you struggle.</li>
              <li><strong className="text-fg">7. Progression</strong> — spaced reviews and a clear next step that builds on this lesson.</li>
            </ol>
          </div>
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Ranks you earn along the way</h2>
            <ol className="mt-4 divide-y divide-line/80 text-sm">
              {RANKS.map((r, i) => (
                <li key={r.name} className="flex items-center justify-between gap-3 py-2.5">
                  <span>{i + 1}. {r.name}</span>
                  <span className="text-xs text-muted">{r.minXp.toLocaleString()} XP</span>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              The final rank, <strong className="text-fg">Career Ready</strong>, requires demonstrated competency: readiness score, capstone projects, bosses, and mock interviews — not XP alone.
            </p>
          </div>
        </section>

        <section className="border-t border-line/80 py-12">
          <h2 className="text-xl font-semibold tracking-tight">About the AI tutor</h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
            The tutor is integrated into every lesson and exercise. With an AI provider key (add your own in Profile → AI provider key, or set <code className="code-inline">AI_API_KEY</code> on the server), it gives full conversational tutoring using your progress, code, and error output. Without a key, a clearly labelled built-in tutor still answers using your lesson content, the progressive hint ladder, and diagnosis of your error messages. Mock interviews work the same way: an AI interviewer when a key is present, a deterministic rubric with model answers otherwise.
          </p>
        </section>
      </main>

      <footer className="border-t border-line/80 py-8 text-center text-xs text-muted">
        PyForge — teach, demonstrate, practice, evaluate, reinforce, advance.
      </footer>
    </div>
  );
}
