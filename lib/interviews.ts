import { randomUUID } from "node:crypto";
import { dbAll, dbGet, dbInsert, dbUpdate, eq, nowMs, parseJson } from "./db";
import { INTERVIEW_QUESTIONS, INTERVIEW_ROLES } from "./curriculum";
import type { InterviewQuestion } from "./curriculum/types";
import { aiConfig, chatComplete, extractJson } from "./ai";
import { applyXp } from "./xp";
import { evaluateAchievements } from "./achievements";

type Row = Record<string, unknown>;

export type PublicQuestion = { id: string; category: InterviewQuestion["category"]; question: string; code?: string };
export type FeedbackItem = {
  id: string;
  category: string;
  question: string;
  answer: string;
  score: number;
  feedback: string;
  matched: string[];
  missed: string[];
  modelAnswer: string;
};
export type InterviewFeedback = {
  overall: number;
  items: FeedbackItem[];
  strengths: string[];
  improvements: string[];
  mode: string;
  aiNotice?: string;
};
export type InterviewView = {
  id: string;
  role: string;
  mode: "ai" | "guided";
  status: "in_progress" | "completed";
  createdAt: number;
  completedAt: number | null;
  score: number;
  questions: PublicQuestion[];
  answers: string[];
  currentIndex: number;
  feedback: InterviewFeedback | null;
};

function pub(q: InterviewQuestion): PublicQuestion {
  return { id: q.id, category: q.category, question: q.question, code: q.code };
}

function questionById(id: string): InterviewQuestion {
  const q = INTERVIEW_QUESTIONS.find((x) => x.id === id);
  if (!q) throw new Error(`Unknown interview question: ${id}`);
  return q;
}

function pickForRole(role: string): InterviewQuestion[] {
  const pool = [...INTERVIEW_QUESTIONS];
  const own = pool.filter((q) => q.role === role);
  const any = pool.filter((q) => q.role === "Any");
  const other = pool.filter((q) => q.role !== role && q.role !== "Any");
  const picked: InterviewQuestion[] = [];
  const take = (list: InterviewQuestion[], category: InterviewQuestion["category"], count: number) => {
    let n = 0;
    for (const q of list) {
      if (n >= count) break;
      if (q.category === category && !picked.includes(q)) {
        picked.push(q);
        n++;
      }
    }
    return n;
  };
  // 2 python, 1 code-reading, 1 debugging, 1 project, 1 behavioral — role-specific first.
  const py1 = take(own, "python", 2);
  if (py1 < 2) take(other, "python", 2 - py1);
  take([...own, ...other], "code-reading", 1);
  take([...own, ...other], "debugging", 1);
  take(any, "project", 1);
  take(any, "behavioral", 1);
  for (const q of [...own, ...other, ...any]) {
    if (picked.length >= 6) break;
    if (!picked.includes(q)) picked.push(q);
  }
  return picked.slice(0, 6);
}

async function startInterview(userId: string, role: string): Promise<InterviewView> {
  const validRole = INTERVIEW_ROLES.includes(role) ? role : INTERVIEW_ROLES[0];
  const questions = pickForRole(validRole);
  const id = randomUUID();
  const mode: "ai" | "guided" = (await aiConfig(userId)).configured ? "ai" : "guided";
  const now = nowMs();
  await dbInsert("interviews", {
    id,
    user_id: userId,
    role: validRole,
    mode,
    status: "in_progress",
    questions_json: JSON.stringify(questions),
    answers_json: "[]",
    score: 0,
    feedback_json: "{}",
    created_at: now,
  });
  return toView((await getRow(userId, id)) as Row);
}

async function getRow(userId: string, id: string): Promise<Row | undefined> {
  return dbGet<Row>("interviews", [eq("id", id), eq("user_id", userId)]);
}

function toView(row: Row): InterviewView {
  const rawQuestions = parseJson<InterviewQuestion[]>(String(row.questions_json ?? "[]"), []);
  const answers = parseJson<string[]>(String(row.answers_json ?? "[]"), []);
  const feedback = parseJson<InterviewFeedback | null>(String(row.feedback_json ?? "null"), null);
  const hasFeedback = feedback && typeof feedback === "object" && Array.isArray(feedback.items);
  return {
    id: String(row.id),
    role: String(row.role),
    mode: row.mode === "ai" ? "ai" : "guided",
    status: row.status === "completed" ? "completed" : "in_progress",
    createdAt: Number(row.created_at),
    completedAt: row.completed_at != null ? Number(row.completed_at) : null,
    score: Number(row.score ?? 0),
    questions: rawQuestions.map(pub),
    // Only the answers that were actually saved (the UI uses answers.length as the current index).
    answers: answers.slice(0, rawQuestions.length),
    currentIndex: Math.min(answers.length, Math.max(0, rawQuestions.length - 1)),
    feedback: hasFeedback ? feedback : null,
  };
}

export async function getInterview(userId: string, id: string): Promise<InterviewView | null> {
  const row = await getRow(userId, id);
  return row ? toView(row) : null;
}

export async function listInterviews(userId: string): Promise<{ id: string; role: string; score: number; completedAt: number | null; status: string }[]> {
  const rows = await dbAll<Row>("interviews", [eq("user_id", userId)], {
    columns: ["id", "role", "score", "completed_at", "status"],
    order: [{ col: "created_at", asc: false }],
  });
  return rows.map((r) => ({
    id: String(r.id),
    role: String(r.role),
    score: Number(r.score ?? 0),
    completedAt: r.completed_at != null ? Number(r.completed_at) : null,
    status: String(r.status),
  }));
}

export async function saveInterviewAnswer(userId: string, id: string, answer: string): Promise<InterviewView | null> {
  const row = await getRow(userId, id);
  if (!row) return null;
  if (row.status === "completed") return toView(row);
  const questions = parseJson<InterviewQuestion[]>(String(row.questions_json ?? "[]"), []);
  const answers = parseJson<string[]>(String(row.answers_json ?? "[]"), []);
  answers.push(String(answer ?? "").slice(0, 6000));
  await dbUpdate("interviews", [eq("id", id), eq("user_id", userId)], { answers_json: JSON.stringify(answers.slice(0, questions.length)) });
  return toView((await getRow(userId, id)) as Row);
}

function tokens(s: string): string[] {
  return s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
}

function matchesPoint(point: string, text: string): boolean {
  const lower = point.toLowerCase();
  if (text.includes(lower)) return true;
  const ts = tokens(point);
  if (ts.length === 0) return false;
  const hits = ts.filter((t) => text.includes(t)).length;
  return hits / ts.length >= 0.6;
}

/** Deterministic rubric used for guided mode and as a fallback when AI is unavailable. */
function rubricScore(q: InterviewQuestion, answer: string): Omit<FeedbackItem, "question" | "answer" | "modelAnswer" | "category"> {
  const text = answer.toLowerCase().trim();
  const words = text.split(/\s+/).filter(Boolean);
  const matched = q.keyPoints.filter((p) => matchesPoint(p, text));
  const missed = q.keyPoints.filter((p) => !matched.includes(p));
  const coverage = q.keyPoints.length ? matched.length / q.keyPoints.length : 0;
  const lengthScore = Math.min(1, words.length / 55);
  const structure = /\bfor example\b|\bfor instance\b|\bbecause\b|\bfirst\b|\bthen\b|\bso that\b|\bin my project\b/.test(text) ? 1 : 0;
  let score = Math.round(Math.min(1, coverage * 0.62 + lengthScore * 0.28 + structure * 0.1) * 100);
  if (words.length < 8) score = Math.min(score, 25);
  const parts: string[] = [];
  if (words.length < 8) parts.push("Your answer is very short. In a real interview, say your point, then justify it, then give a short example.");
  else parts.push(`You covered ${matched.length} of ${q.keyPoints.length} key points.`);
  if (matched.length) parts.push(`Strong: ${matched.join("; ")}.`);
  if (missed.length) parts.push(`Next time also mention: ${missed.join("; ")}.`);
  if (!structure && words.length >= 8) parts.push("Make the structure explicit: “The idea is… For example… Because…”.");
  return { id: q.id, score, feedback: parts.join(" "), matched, missed };
}

function band(score: number): string {
  if (score >= 80) return "strong";
  if (score >= 60) return "solid";
  if (score >= 40) return "developing";
  return "needs work";
}

async function aiEvaluate(questions: InterviewQuestion[], answers: string[], userId?: string | null): Promise<{ items: { id: string; score: number; feedback: string }[] } | null> {
  const cfg = await aiConfig(userId);
  if (!cfg.configured) return null;
  const payload = questions.map((q, i) => ({ id: q.id, question: q.question, keyPoints: q.keyPoints, modelAnswer: q.modelAnswer, answer: answers[i] ?? "" }));
  const messages = [
    {
      role: "system" as const,
      content:
        "You are a fair technical interviewer for junior Python roles. Score each answer 0-100 against the key points: reward correct, specific, well-structured answers; penalise vague or empty ones. Never invent requirements not in the key points. Reply with JSON only: {\"items\":[{\"id\":\"...\",\"score\":0,\"feedback\":\"2-3 sentences: what was good, what was missing, one concrete improvement\"}]}",
    },
    { role: "user" as const, content: JSON.stringify(payload).slice(0, 12000) },
  ];
  const reply = await chatComplete(messages, { maxTokens: 900, temperature: 0.2, timeoutMs: 30000, userId });
  const parsed = extractJson<{ items?: { id: string; score: number; feedback: string }[] }>(reply);
  if (!parsed?.items || !Array.isArray(parsed.items)) return null;
  return { items: parsed.items };
}

export async function finishInterview(userId: string, id: string): Promise<{ ok: boolean; error?: string; interview?: InterviewView; xpAwarded?: number; newAchievements?: string[] }> {
  const row = await getRow(userId, id);
  if (!row) return { ok: false, error: "Interview not found." };
  if (row.status === "completed") return { ok: true, interview: toView(row), xpAwarded: 0, newAchievements: [] };
  const questions = parseJson<InterviewQuestion[]>(String(row.questions_json ?? "[]"), []);
  const answers = parseJson<string[]>(String(row.answers_json ?? "[]"), []);
  if (answers.length < questions.length) return { ok: false, error: "Answer all questions before finishing." };

  let aiItems: { id: string; score: number; feedback: string }[] | null = null;
  let aiNotice: string | undefined;
  if (row.mode === "ai") {
    if (!(await aiConfig(userId)).configured) {
      aiNotice = "The AI key was removed before scoring, so the deterministic rubric was used.";
    } else {
      try {
        aiItems = (await aiEvaluate(questions, answers, userId))?.items ?? null;
        if (!aiItems) aiNotice = "The AI evaluator returned an unexpected response, so the deterministic rubric was used.";
      } catch (err) {
        aiNotice = `The AI evaluator could not be reached (${err instanceof Error ? err.message.slice(0, 120) : "error"}). The deterministic rubric was used.`;
      }
    }
  }

  const items: FeedbackItem[] = questions.map((q, i) => {
    const answer = answers[i] ?? "";
    const base = rubricScore(q, answer);
    const ai = aiItems?.find((x) => x.id === q.id);
    const score = ai && Number.isFinite(Number(ai.score)) ? Math.max(0, Math.min(100, Math.round(Number(ai.score)))) : base.score;
    return {
      id: q.id,
      category: q.category,
      question: q.question,
      answer,
      score,
      feedback: (ai?.feedback || base.feedback) + ` (${band(score)})`,
      matched: base.matched,
      missed: base.missed,
      modelAnswer: q.modelAnswer,
    };
  });
  const overall = Math.round(items.reduce((s, it) => s + it.score, 0) / Math.max(1, items.length));
  const catAvg = (cat: string) => {
    const xs = items.filter((it) => it.category === cat);
    return xs.length ? Math.round(xs.reduce((s, it) => s + it.score, 0) / xs.length) : null;
  };
  const strengths: string[] = [];
  const improvements: string[] = [];
  const labels: Record<string, string> = { python: "Python knowledge", "code-reading": "Reading code aloud", debugging: "Debugging explanations", project: "Presenting your project", behavioral: "Behavioural answers" };
  for (const cat of Object.keys(labels)) {
    const avg = catAvg(cat);
    if (avg === null) continue;
    if (avg >= 75) strengths.push(`${labels[cat]}: ${avg}/100 — keep this level.`);
    else if (avg < 65) improvements.push(`${labels[cat]}: ${avg}/100 — practise this with the model answers below and retry the interview.`);
  }
  const weakPoints = items.flatMap((it) => it.missed).slice(0, 4);
  if (weakPoints.length) improvements.push(`Recurring missing ideas: ${weakPoints.join("; ")}.`);
  if (!strengths.length) strengths.push("You completed a full interview — that is real practice. Use the model answers to raise your scores next time.");
  if (!improvements.length) improvements.push("Strong session. Try a different role track or answer under a 2-minute timer per question.");

  const feedback: InterviewFeedback = { overall, items, strengths, improvements, mode: row.mode === "ai" && aiItems ? "ai" : "guided-rubric", aiNotice };
  const now = nowMs();
  await dbUpdate("interviews", [eq("id", id), eq("user_id", userId)], {
    status: "completed",
    score: overall,
    feedback_json: JSON.stringify(feedback),
    completed_at: now,
  });
  const xpAwarded = await applyXp(userId, 80, `Mock interview: ${row.role}`, `interview:${id}`);
  const newAchievements = await evaluateAchievements(userId);
  return { ok: true, interview: toView((await getRow(userId, id)) as Row), xpAwarded, newAchievements };
}

export { startInterview };
