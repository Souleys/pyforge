import { aiConfig, chatComplete, type ChatMessage } from "./ai";
import type { AiProvider } from "./providers";
import { BOSS_MAP, LESSON_MAP, SIDE_MAP } from "./curriculum";
import type { Exercise } from "./curriculum/types";
import { getDb, nowMs } from "./db";

export type TutorStyle = "simple" | "analogy" | "step" | "technical" | "examples";

export type TutorRequest = {
  message: string;
  lessonId?: string | null;
  exerciseKind?: "guided" | "independent" | "easier" | null;
  sideId?: string | null;
  bossId?: string | null;
  code?: string | null;
  lastOutput?: string | null;
  style?: TutorStyle | null;
  hintsUsed?: number;
  history?: { role: "user" | "assistant"; content: string }[];
  learner?: string | null;
};

export type TutorResponse = {
  reply: string;
  source: "ai" | "offline";
  hintLevel?: number;
  hintTotal?: number;
  hasSolution: boolean;
  notice?: string;
  /** Mode fields are always filled by tutorReply so the UI never guesses from cached state. */
  aiConfigured?: boolean;
  provider?: AiProvider | null;
  model?: string | null;
  /** Mode that produced this answer: "Gemini · model", "Built-in tutor · no key", ... */
  modeLabel?: string;
  /** What the saved key connects to right now (header). */
  connectedLabel?: string;
  /** Short provider error when the saved key call failed. */
  providerError?: string;
};

/** Human label for the current tutor connection or answer mode. */
export function aiModeLabel(cfg: { configured: boolean; provider?: AiProvider | null; model?: string | null }): string {
  if (!cfg.configured) return "Built-in tutor · no key";
  const name = cfg.provider === "google" ? "Gemini" : "OpenAI-compatible";
  return `${name} · ${cfg.model ?? "unknown model"}`;
}

type Resolved = { exercise?: Exercise; title: string; lessonId?: string };

function resolveExercise(req: TutorRequest): Resolved {
  if (req.sideId && SIDE_MAP[req.sideId]) return { exercise: SIDE_MAP[req.sideId].challenge, title: SIDE_MAP[req.sideId].title, lessonId: SIDE_MAP[req.sideId].relatedLesson };
  if (req.bossId && BOSS_MAP[req.bossId]) return { exercise: BOSS_MAP[req.bossId].challenge, title: BOSS_MAP[req.bossId].title };
  const lesson = req.lessonId ? LESSON_MAP[req.lessonId] : undefined;
  if (!lesson) return { title: "" };
  if (req.exerciseKind === "guided") return { exercise: lesson.guided, title: "Guided practice", lessonId: lesson.id };
  if (req.exerciseKind === "easier") return { exercise: lesson.remediation.easier, title: "Easier practice", lessonId: lesson.id };
  if (req.exerciseKind === "independent") return { exercise: lesson.independent, title: "Independent practice", lessonId: lesson.id };
  return { title: lesson.title, lessonId: lesson.id };
}

const ERROR_GUIDE: { match: RegExp; name: string; advice: string[] }[] = [
  {
    match: /SyntaxError|unterminated string|invalid syntax|expected ':'|EOL while scanning/i,
    name: "SyntaxError",
    advice: [
      "Python could not parse the code, so nothing ran. Check the line number in the error.",
      "Look for a missing `:` at the end of an `if`, `for`, `while`, `def` or `class` line.",
      "Check that every opening `(` `[` `{` and quote `\"` `'` has a matching closing one on the SAME line (unless you use triple quotes).",
      "An apostrophe inside a single-quoted string closes the string early: use double quotes or escape it.",
    ],
  },
  {
    match: /NameError/i,
    name: "NameError",
    advice: [
      "Python met a name it has never been given a value. The message names the variable exactly.",
      "Check the spelling and upper/lower case — `Score` and `score` are different names.",
      "Make sure the value is created BEFORE the line that uses it, and at the same indentation level (a variable created inside a function does not exist outside it).",
      "If the value should be text, wrap it in quotes: `name = \"Ada\"`, not `name = Ada`.",
    ],
  },
  {
    match: /IndentationError|unexpected indent|expected an indented block/i,
    name: "IndentationError",
    advice: [
      "Python uses indentation to know which lines belong inside a block.",
      "Lines after a line ending in `:` must be indented one level (4 spaces).",
      "Do not mix tabs and spaces. Use the same number of spaces on every line of the same block.",
      "Code that should run after the block must go back to the previous indentation.",
    ],
  },
  {
    match: /TypeError/i,
    name: "TypeError",
    advice: [
      "An operation got a value of the wrong type. Read the types in the message (for example `str` and `int`).",
      "`input()` always returns text. Convert it first: `int(input(...))` or `float(input(...))`.",
      "To join text and a number, use an f-string: `f\"Total: {total}\"` instead of `\"Total: \" + total`.",
      "If the message says `NoneType`, a function probably printed the result instead of returning it, or forgot `return`.",
    ],
  },
  {
    match: /ValueError/i,
    name: "ValueError",
    advice: [
      "The type was right but the value could not be used. For `int(\"abc\")`, the text is not a whole number.",
      "Check what `input()` actually received — spaces and empty lines cause this with empty input.",
      "If you unpack values, make sure the counts on both sides match.",
      "If bad user input is expected, catch it with `try/except ValueError` and ask again.",
    ],
  },
  {
    match: /IndexError/i,
    name: "IndexError",
    advice: [
      "You asked for a position that does not exist. Valid indexes for a list of length n are `0` to `n-1`.",
      "`for i in range(len(items))` gives `n` values (0..n-1), so avoid using `i` after the loop expecting the last item; use `items[-1]`.",
      "Check whether the list is empty before taking `items[0]`.",
      "Print `len(items)` right before the failing line to confirm your assumption.",
    ],
  },
  {
    match: /KeyError/i,
    name: "KeyError",
    advice: [
      "The dictionary does not have that key. The message shows the exact key it looked for.",
      "Check spelling and case: `\"Name\"` and `\"name\"` are different keys.",
      "Use `d.get(key, default)` when a key may be missing, or check `if key in d:` first.",
      "Print `d.keys()` (or the whole dictionary) before the failing line to see what is really stored.",
    ],
  },
  {
    match: /ZeroDivisionError/i,
    name: "ZeroDivisionError",
    advice: [
      "Something divided by zero. Find the denominator in the failing line.",
      "Guard it: `if count == 0: return 0` (or check `if denom != 0:`) before dividing.",
      "If the denominator is a count, print it — it is probably 0 because the loop did not run or the input was empty.",
    ],
  },
  {
    match: /AttributeError/i,
    name: "AttributeError",
    advice: [
      "You called a method or attribute that this object's type does not have.",
      "The message tells you the type (for example `NoneType` has no `.append`) — check whether a function returned `None` by accident.",
      "Check whether the value is a list, a string or a dictionary from how it was created.",
    ],
  },
  {
    match: /EOFError/i,
    name: "EOFError",
    advice: [
      "`input()` ran out of input. Check that the number of `input()` calls matches the input lines in the task.",
      "For single-run testing, fill the input box with one value per line.",
    ],
  },
  {
    match: /AssertionError|Check failed|Check crashed|assert/i,
    name: "Failing check",
    advice: [
      "The code ran without crashing, but a check found a wrong result. Read the check name and message — they describe the expected behaviour.",
      "Find the smallest input that fails (use the sample) and trace your code by hand on it. Print the value at each step.",
      "Compare what your function RETURNS with what the check expects: same type, same order, same formatting.",
      "Change ONE thing, then run the checks again.",
    ],
  },
  {
    match: /timeout|timed out|infinite/i,
    name: "Timeout",
    advice: [
      "The program did not finish. That usually means an infinite loop.",
      "In a `while` loop, check that the condition actually becomes `False` — does the loop body update the variable used in the condition?",
      "Reduce the problem: test with the smallest input first.",
    ],
  },
];

function errorGuide(output: string): string[] | null {
  for (const g of ERROR_GUIDE) if (g.match.test(output)) return [`**${g.name}.**`, ...g.advice.map((a) => `- ${a}`)];
  return null;
}

function lessonContext(lessonId?: string | null): string {
  const l = lessonId ? LESSON_MAP[lessonId] : undefined;
  if (!l) return "";
  const parts: string[] = [];
  parts.push("**Where you are:** " + l.title);
  parts.push(l.explain[0] ? `**Core idea:** ${l.explain[0].body}` : "");
  if (l.explain.find((b) => b.analogy)?.analogy) parts.push(`**Analogy:** ${l.explain.find((b) => b.analogy)!.analogy}`);
  return parts.join("\n\n");
}

function offlineReply(req: TutorRequest, fallback = false): TutorResponse {
  const raw = (req.message || "").trim();
  const msg = raw.toLowerCase();
  const style = req.style ?? null;
  const lesson = req.lessonId ? LESSON_MAP[req.lessonId] : undefined;
  const res = resolveExercise(req);
  const hints = res.exercise?.hints ?? [];
  const hintUsed = Math.max(0, Math.floor(Number(req.hintsUsed) || 0));
  const header = fallback
    ? "**Built-in tutor (fallback).** The saved AI key was tried, but the provider call failed, so I used the built-in rule-based tutor instead. I use your lesson content and your error output. "
    : "**Built-in tutor (offline).** I am the rule-based tutor that works without an AI key. I use your lesson content and your error output. ";

  const wantsHint = /\bhint\b|clue|nudge|without telling|push me|stuck/.test(msg);
  const wantsAnswer = /\b(answer|solution|solve it for me|full code|show me the code)\b/.test(msg);
  const hasError = Boolean(req.lastOutput && req.lastOutput.trim());
  const asksError = /not work|isn'?t work|doesn'?t work|error|bug|wrong|fail|traceback|crash|can'?t|cannot|why.*(wrong|fail|error)|check/.test(msg);

  if (wantsAnswer && !wantsHint && !/\bwhy\b|explain/.test(msg)) {
    return {
      reply:
        header +
        "\n\nI will not hand you the full solution straight away — copying it skips the learning. Let's get you there:\n" +
        (hints.length ? `- Open **Hint 1** in the exercise panel (or ask me for a hint).\n- Hints get more specific: there are ${hints.length} in total.\n` : "") +
        "- Tell me the error message or which check fails, and I will help you read it.\n- If you are truly stuck, use **Show worked solution** — you still get partial XP and can retype it yourself after reading.",
      source: "offline",
      hasSolution: true,
    };
  }

  if (wantsHint || (asksError && !hasError && !/why/.test(msg))) {
    if (res.exercise && hints.length) {
      const next = Math.min(hints.length - 1, hintUsed);
      const more = hintUsed >= hints.length;
      return {
        reply:
          header +
          `\n\n**Progressive hint ${next + 1} of ${hints.length} for ${res.title}:**\n\n> ${hints[next]}\n\n` +
          (more
            ? "These are all the hints. Next step: try the **easier version** in the Reinforce tab and rebuild the idea in smaller pieces. If it still does not click, open the worked solution, read it line by line, close it, and retype the answer from memory."
            : "Try that change, run the checks, then come back for the next hint if you need it.") +
          (res.exercise.prompt ? `\n\n**Reminder of the task:** ${res.exercise.prompt}` : ""),
        source: "offline",
        hintLevel: next + 1,
        hintTotal: hints.length,
        hasSolution: true,
      };
    }
    return {
      reply:
        header +
        "\n\nI can give a precise hint when you ask from inside an exercise (the tutor knows which exercise is open).\n\n" +
        lessonContext(req.lessonId) +
        "\n\nTell me which part is unclear — for example: “I don't understand the loop condition” or paste the error message.",
      source: "offline",
      hasSolution: Boolean(lesson),
    };
  }

  if (hasError || (asksError && hasError)) {
    const out = String(req.lastOutput ?? "");
    const guide = errorGuide(out);
    const firstLine = out.split("\n").find((l) => /Error|Exception|Check|Traceback/i.test(l)) ?? out.split("\n").slice(-3).join(" ");
    const body = guide
      ? guide.join("\n")
      : ["I could not recognise a specific error, so use the general debugging loop:", "- Read the last line of output first — it names the error type and message.", "- Find the line number mentioned and check what each name on that line holds (print it).", "- Test one small input, change one thing, run again."].join("\n");
    return {
      reply:
        header +
        "\n\n**What the output says:** `" + firstLine.replace(/`/g, "'").slice(0, 180) + "`\n\n" +
        body +
        "\n\n**Your next step:** fix ONE thing, run the checks, and paste the new output here if it still fails." +
        (req.code ? `\n\nYour code has ${String(req.code).split("\n").length} lines. Before changing it, re-read the task:\n\n> ${res.exercise?.prompt ?? lesson?.tagline ?? ""}` : ""),
      source: "offline",
      hasSolution: true,
    };
  }

  const wantsJob = /real job|job|professional|industry|workplace|interview|career/.test(msg);
  if (wantsJob) {
    if (lesson) return { reply: header + `\n\n**How this is used at work — ${lesson.title}:**\n\n${lesson.jobContext}`, source: "offline", hasSolution: true };
    return {
      reply:
        header +
        "\n\nPython at work shows up in four common shapes: automation scripts (files, reports), backend services (APIs + databases), data work (cleaning, analysis, visualisation), and quality work (tests, CI). Ask this question again inside a lesson and I will give the specific job context for that skill.",
      source: "offline",
      hasSolution: true,
    };
  }

  const wantsExample = /another example|example|show me/.test(msg) && !wantsHint;
  if (wantsExample && lesson) {
    const ex = lesson.examples[lesson.examples.length - 1];
    const easier = lesson.remediation.easier;
    return {
      reply:
        header +
        `\n\n**Another angle on ${lesson.title}:**\n\n` +
        (ex ? `**${ex.title}** — ${ex.goal}\n\n\`\`\`python\n${ex.code}\n\`\`\`\n\nExpected output:\n\`\`\`\n${ex.output.slice(0, 400)}\n\`\`\`\n\nLine by line:\n${ex.walkthrough.map((w) => `- **Lines ${w.lines}:** ${w.note}`).join("\n")}\n\nTry this: ${ex.tryIt}` : lesson.remediation.analogy) +
        `\n\n**Then practise the smaller version:** ${easier.prompt}\n\n${easier.starter ? "Starter code is in the Reinforce tab → Easier practice." : ""}`,
      source: "offline",
      hasSolution: true,
    };
  }

  if ((style || /don'?t understand|differently|simpler|simple|like i'?m|confus|again|explain|mean|why/.test(msg)) && lesson) {
    const rem = lesson.remediation;
    if (style === "analogy") return { reply: header + `\n\n**Analogy:** ${rem.analogy}\n\n${rem.explainAgain}`, source: "offline", hasSolution: true };
    if (style === "step") {
      const ex = lesson.examples[0];
      return {
        reply: header + `\n\n**Step by step — ${lesson.title}:**\n\n${rem.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\n${ex ? `Now read this example aloud one line at a time:\n\n\`\`\`python\n${ex.code}\n\`\`\`\n\n${ex.walkthrough.map((w) => `- Lines ${w.lines}: ${w.note}`).join("\n")}` : ""}`,
        source: "offline",
        hasSolution: true,
      };
    }
    if (style === "technical") {
      return {
        reply: header + `\n\n**Technical view — ${lesson.title}:**\n\n${lesson.explain.map((b) => `**${b.heading}**\n${b.body}`).join("\n\n")}\n\n${lesson.jobContext}`,
        source: "offline",
        hasSolution: true,
      };
    }
    if (style === "examples") {
      const ex = lesson.examples[0];
      return {
        reply: header + `\n\n**Worked example to study — ${lesson.title}:**\n\n${ex ? `\`\`\`python\n${ex.code}\n\`\`\`\n\nOutput:\n\`\`\`\n${ex.output.slice(0, 400)}\n\`\`\`\n\n${ex.walkthrough.map((w) => `- Lines ${w.lines}: ${w.note}`).join("\n")}\n\nCommon mistake: ${ex.mistakes[0] ?? "typos in names"}\n\nTry it: ${ex.tryIt}` : lesson.remediation.analogy}`,
        source: "offline",
        hasSolution: true,
      };
    }
    const simpler = `**${lesson.title} in plain words:** ${rem.explainAgain}\n\n**A different picture:** ${rem.analogy}\n\n**Small steps:**\n${rem.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\n**You already know:** ${lesson.connectsFrom}`;
    return { reply: header + "\n\n" + simpler + (lesson.recap?.length ? `\n\n**Remember:** ${lesson.recap[0]}` : ""), source: "offline", hasSolution: true };
  }

  if (!msg || /^(hi|hello|hey|help|start)\b/.test(msg)) {
    return {
      reply:
        header +
        "\n\nAsk me things like:\n- “I don't understand this” (from inside a lesson)\n- “Give me a hint without telling me the answer” (from inside an exercise)\n- “Why isn't my code working?” and paste or run the code so I can see the output\n- “Explain this like I'm completely new”\n- “How would this be used in a real job?”\n\nYou can also pick an explanation style: simple, analogy, step-by-step, technical or more examples." +
        (lesson ? `\n\n${lessonContext(req.lessonId)}` : ""),
      source: "offline",
      hasSolution: true,
    };
  }

  const ctx = lesson ? lessonContext(req.lessonId) : "";
  return {
    reply:
      header +
      (ctx ? "\n\n" + ctx : "") +
      "\n\n**Try one of these next:**\n- Ask for a **hint** (inside an exercise)\n- Paste the **error output** and ask “why isn't my code working?”\n- Ask me to **explain it differently**, with an **analogy**, or in **small steps**\n- Ask **how this is used in a real job**" +
      (res.exercise ? `\n\nCurrent exercise: **${res.title}** — ${res.exercise.prompt}` : ""),
    source: "offline",
    hasSolution: Boolean(res.exercise || lesson),
  };
}

function systemPrompt(req: TutorRequest): string {
  const lesson = req.lessonId ? LESSON_MAP[req.lessonId] : undefined;
  const res = resolveExercise(req);
  const parts: string[] = [
    "You are the PyForge tutor: a patient, excellent programming instructor for absolute beginners learning Python.",
    "Rules: never shame or discourage the learner. Explain in plain English before terminology. Use short paragraphs, **bold** for key terms, `backticks` for code, and '- ' bullet lines. Keep answers under 220 words unless asked for more.",
    "Never give the full solution to an exercise immediately. If the learner asks for the answer, give the next progressive hint instead and explain the first step toward it.",
    "If the learner's code or output shows an error, name the error type, explain what it means, and point to the specific line or construct to inspect.",
    "Adapt to the learner's demonstrated level. If a prerequisite seems missing, say which earlier idea to review.",
    "Escape sequences: when you talk about or show Python escapes such as \\n, \\t, \\\" or \\\\, keep the backslash visible and put the example inside code formatting (inline backticks or a fenced code block). For example, write a newline example as `print(\"a\\nb\")` in a code span with the characters \\ and n visible, not as a real line break. Use real newlines only for real line breaks and Markdown paragraphs.",
  ];
  if (req.learner) parts.push(`Learner profile: ${req.learner}`);
  if (lesson) {
    parts.push(
      `Current lesson: ${lesson.title} (Level ${lesson.level}). Objectives: ${lesson.objectives.join("; ")}. Prerequisites: ${lesson.prerequisites.join(", ") || "none"}. Recap: ${lesson.recap.join(" | ")}. Job context: ${lesson.jobContext}`
    );
  }
  if (res.exercise) {
    parts.push(
      `Open exercise (${res.title}): ${res.exercise.prompt}\nRequirements: ${res.exercise.requirements.join("; ")}\nHints in order (reveal at most the next one): ${res.exercise.hints.map((h, i) => `[${i + 1}] ${h}`).join(" | ")}\nLearner has used ${Math.max(0, Math.floor(Number(req.hintsUsed) || 0))} of ${res.exercise.hints.length} hints. Do NOT include the worked solution code.`
    );
  }
  if (req.code) parts.push(`Learner's current code:\n\`\`\`python\n${req.code.slice(0, 3000)}\n\`\`\``);
  if (req.lastOutput) parts.push(`Last run output:\n${req.lastOutput.slice(0, 1500)}`);
  if (req.style) parts.push(`Requested explanation style: ${req.style}.`);
  return parts.join("\n\n");
}

export async function tutorReply(req: TutorRequest, userId?: string | null): Promise<TutorResponse> {
  const cfg = aiConfig(userId);
  const connectedLabel = aiModeLabel(cfg);
  const modeFields = {
    aiConfigured: cfg.configured,
    provider: cfg.configured ? cfg.provider : null,
    model: cfg.configured ? cfg.model : null,
    connectedLabel,
  };
  if (!cfg.configured) {
    return { ...offlineReply(req), ...modeFields, modeLabel: "Built-in tutor · no key" };
  }
  const offline = offlineReply(req, true);
  const started = Date.now();
  const safeError = (err: unknown) => {
    const raw = err instanceof Error && err.message ? err.message.slice(0, 140) : "unknown error";
    return cfg.key ? raw.split(cfg.key).join("***") : raw;
  };
  try {
    const messages: ChatMessage[] = [{ role: "system", content: systemPrompt(req) }];
    for (const h of (req.history ?? []).slice(-8)) messages.push({ role: h.role, content: String(h.content).slice(0, 2000) });
    messages.push({ role: "user", content: req.message || "Please help me with this lesson." });
    const reply = await chatComplete(messages, { maxTokens: 650, temperature: 0.4, timeoutMs: 28000, userId });
    // Server-side proof of which model answered (never includes the key).
    console.info(`[tutor] source=ai provider=${cfg.provider} model=${cfg.model} durationMs=${Date.now() - started}`);
    return {
      reply,
      source: "ai",
      hasSolution: offline.hasSolution,
      hintLevel: offline.hintLevel,
      hintTotal: offline.hintTotal,
      ...modeFields,
      modeLabel: connectedLabel,
    };
  } catch (err) {
    const short = safeError(err);
    console.warn(`[tutor] source=offline-fallback provider=${cfg.provider} model=${cfg.model} durationMs=${Date.now() - started} error=${short}`);
    const notice = `The AI service could not be reached (${short}). I used the built-in offline tutor instead.`;
    return { ...offline, notice, ...modeFields, modeLabel: "Built-in tutor · key call failed", providerError: short };
  }
}

export function saveTutorMessages(userId: string, lessonId: string | null, userMessage: string, reply: string, style: string | null): void {
  const db = getDb();
  const now = nowMs();
  db.prepare("INSERT INTO tutor_messages (user_id, lesson_id, role, content, style, created_at) VALUES (?, ?, 'user', ?, ?, ?)").run(
    userId,
    lessonId,
    userMessage.slice(0, 4000),
    style,
    now
  );
  db.prepare("INSERT INTO tutor_messages (user_id, lesson_id, role, content, style, created_at) VALUES (?, ?, 'assistant', ?, ?, ?)").run(
    userId,
    lessonId,
    reply.slice(0, 8000),
    style,
    now + 1
  );
}

export function getTutorHistory(userId: string, lessonId?: string | null, limit = 20): { role: "user" | "assistant"; content: string; createdAt: number }[] {
  const db = getDb();
  const rows = lessonId
    ? (db.prepare("SELECT role, content, created_at FROM tutor_messages WHERE user_id = ? AND lesson_id = ? ORDER BY id DESC LIMIT ?").all(userId, lessonId, limit) as Record<string, unknown>[])
    : (db.prepare("SELECT role, content, created_at FROM tutor_messages WHERE user_id = ? ORDER BY id DESC LIMIT ?").all(userId, limit) as Record<string, unknown>[]);
  return rows
    .reverse()
    .map((r) => ({ role: r.role === "assistant" ? "assistant" : "user", content: String(r.content), createdAt: Number(r.created_at) }));
}
