import { dbAll, dbGet, eq } from "@/lib/db";
import { PROJECT_MAP } from "@/lib/curriculum";

export const dynamic = "force-dynamic";

export default async function PublicPortfolioPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await dbGet<{ id: string; name: string; portfolio_public: number }>("users", [eq("portfolio_slug", slug)]);
  if (!user || Number(user.portfolio_public) !== 1) {
    return (
      <div className="mx-auto max-w-2xl p-8">
        <h1 className="text-xl font-bold">Portfolio not found</h1>
        <p className="mt-2 text-sm text-muted">This portfolio is private or does not exist.</p>
      </div>
    );
  }
  const rows = await dbAll<Record<string, unknown>>("project_progress", [eq("user_id", user.id), eq("status", "completed")]);
  return (
    <div className="mx-auto max-w-3xl space-y-4 p-6 text-fg">
      <h1 className="text-2xl font-bold">{user.name}&apos;s PyForge portfolio</h1>
      <p className="text-sm text-muted">Completed projects and repository links.</p>
      {rows.length === 0 ? (
        <p className="text-sm text-muted">No completed projects yet.</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((row) => {
            const project = PROJECT_MAP[String(row.project_id)];
            return (
              <li key={String(row.project_id)} className="card p-4">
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
    </div>
  );
}
