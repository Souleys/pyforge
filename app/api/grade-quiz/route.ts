import { isResponse, requireApiUser } from "@/lib/auth";
import { BOSS_MAP, LESSON_MAP, lessonsOfLevel } from "@/lib/curriculum";
import { gradeQuiz } from "@/lib/grade-quiz";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isResponse(user)) return user;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const answers = (body.answers && typeof body.answers === "object" ? body.answers : {}) as Record<string, string>;
  if (body.lessonId) {
    const lesson = LESSON_MAP[String(body.lessonId)];
    if (!lesson) return Response.json({ error: "Lesson not found." }, { status: 404 });
    return Response.json({ grade: gradeQuiz(lesson.quiz, answers) });
  }
  const boss = BOSS_MAP[String(body.bossId ?? "")];
  if (!boss) return Response.json({ error: "Boss not found." }, { status: 404 });
  const pool = lessonsOfLevel(boss.level).flatMap((l) => l.quiz.map((q) => ({ ...q, id: `${l.id}:${q.id}` })));
  const n = Math.min(boss.quizCount, pool.length);
  const questions: typeof pool = [];
  const step = pool.length / Math.max(1, n);
  for (let i = 0; i < n; i++) {
    const q = pool[Math.floor(i * step)];
    if (q && !questions.includes(q)) questions.push(q);
  }
  return Response.json({ grade: gradeQuiz(questions, answers) });
}
