import { isResponse, requireApiUser } from "@/lib/auth";
import { BOSS_MAP, lessonsOfLevel } from "@/lib/curriculum";
import { toPublicExercise, toPublicQuiz } from "@/lib/public-content";
import { getState } from "@/lib/progress";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  const { id } = await ctx.params;
  const boss = BOSS_MAP[id];
  if (!boss) return Response.json({ error: "Boss not found." }, { status: 404 });
  const state = await getState(user.id);
  const missing = boss.requires.filter((r) => !state.lessons[r]?.completed);
  if (missing.length > 0) return Response.json({ error: "This boss is locked." }, { status: 403 });
  const pool = lessonsOfLevel(boss.level).flatMap((l) => l.quiz.map((q) => ({ ...q, id: `${l.id}:${q.id}` })));
  const n = Math.min(boss.quizCount, pool.length);
  const questions: typeof pool = [];
  const step = pool.length / Math.max(1, n);
  for (let i = 0; i < n; i++) {
    const q = pool[Math.floor(i * step)];
    if (q && !questions.includes(q)) questions.push(q);
  }
  return Response.json({
    boss: {
      id: boss.id,
      level: boss.level,
      title: boss.title,
      description: boss.description,
      timeLimitMinutes: boss.timeLimitMinutes,
      flavour: boss.flavour,
      xp: boss.xp,
      passPercent: boss.passPercent,
      requires: boss.requires,
      quiz: toPublicQuiz(questions),
      challenge: toPublicExercise(boss.challenge),
    },
  });
}
