import { dbAll, dbGet, eq } from "@/lib/db";
import { PROJECT_MAP } from "@/lib/curriculum";

export const dynamic = "force-dynamic";

export default async function PublicPortfolioPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await dbGet<{ id: string; name: string; portfolio_public: number }>("users", [eq("portfolio_slug", slug)]);
  if (!user || Number(user.portfolio_public) !== 1) {
    return (
      <div className="min-h-screen bg-bg text-fg">
        <header className="mx-auto flex max-w-3xl items-center gap-2.5 px-5 py-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/15 font-mono text-xs font-bold text-accent">Py</span>
          <span className="text-base font-semibold">PyForge</span>
        </header>
        <main className="mx-auto max-w-3xl px-5 py-10">
          <h1 className="page-title">Portfolio not found</h1>
          <p className="page-lead">This portfolio is private or does not exist.</p>
        </main>
      </div>
    );
  }
  const rows = await dbAll<Record<string, unknown>>("project_progress", [eq("user_id", user.id), eq("status", "completed")]);
  return (
    <div className="min-h-screen bg-bg text-fg">
      <header className="mx-auto flex max-w-3xl items-center gap-2.5 px-5 py-5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/15 font-mono text-xs font-bold text-accent">Py</span>
        <span className="text-base font-semibold">PyForge</span>
      </header>
      <main className="mx-auto max-w-3xl px-5 pb-16 pt-6">
        <h1 className="page-title">{user.name}&apos;s portfolio</h1>
        <p className="page-lead">Completed projects and repository links.</p>
        {rows.length === 0 ? (
          <p className="mt-8 text-sm text-muted">No completed projects yet.</p>
        ) : (
          <ul className="mt-8 divide-y divide-line/80">
            {rows.map((row) => {
              const project = PROJECT_MAP[String(row.project_id)];
              return (
                <li key={String(row.project_id)} className="py-4">
                  <div className="font-semibold">{project?.title ?? String(row.project_id)}</div>
                  <p className="mt-1 text-sm text-muted">{project?.tagline}</p>
                  {String(row.repo_url ?? "") && (
                    <a className="link mt-2 inline-block text-sm" href={String(row.repo_url)} target="_blank" rel="noreferrer">
                      Repository
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
