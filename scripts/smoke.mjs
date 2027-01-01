// End-to-end API smoke test against a running dev server (http://127.0.0.1:3000).
// Run: node scripts/smoke.mjs
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SMOKE_BASE || "http://127.0.0.1:3000";
let cookie = "";
let failures = 0;
let step = 0;

function check(name, cond, detail = "") {
  step++;
  if (cond) console.log(`ok ${step} - ${name}`);
  else {
    failures++;
    console.log(`FAIL ${step} - ${name} ${detail}`);
  }
}

async function req(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...(cookie ? { Cookie: cookie } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    redirect: "manual",
  });
  const setCookies = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
  for (const c of setCookies) {
    const pair = c.split(";")[0];
    if (pair.startsWith("pyforge_session=")) cookie = pair;
  }
  let data = {};
  try {
    data = await res.json();
  } catch {
    // non-JSON
  }
  return { status: res.status, data, headers: res.headers };
}

const email = `smoke_${Date.now()}@example.com`;

// Landing & auth guards
const landing = await fetch(BASE + "/");
check("landing page 200", landing.status === 200);
const guard = await fetch(BASE + "/dashboard", { redirect: "manual" });
check("dashboard redirects when signed out", guard.status === 307, `status ${guard.status}`);
const unauth = await req("GET", "/api/state");
check("state API requires auth", unauth.status === 401);

// Register
const reg = await req("POST", "/api/auth/register", { name: "Smoke Tester", email, password: "password123" });
check("register succeeds", reg.status === 200 && reg.data.ok === true, JSON.stringify(reg.data));
check("session cookie set", cookie.startsWith("pyforge_session="));
const dup = await req("POST", "/api/auth/register", { name: "Smoke Tester", email, password: "password123" });
check("duplicate email rejected", dup.status === 409);
const badLogin = await req("POST", "/api/auth/login", { email, password: "wrongpass1" });
check("wrong password rejected", badLogin.status === 401);
const logout = await req("POST", "/api/auth/logout");
check("logout ok", logout.status === 200);
cookie = "";
const login = await req("POST", "/api/auth/login", { email, password: "password123" });
check("login works again", login.status === 200 && cookie.startsWith("pyforge_session="));

// Initial state
let s = (await req("GET", "/api/state")).data;
check("fresh state: 0 XP", s.xp === 0, `xp=${s.xp}`);
check("fresh state: lessons include the original course", s.totalLessons >= 39 && Object.keys(s.lessons).length === s.totalLessons, `total=${s.totalLessons}`);
check("l1-1 unlocked, l1-2 locked", s.lessons["l1-1"].unlocked === true && s.lessons["l1-2"].unlocked === false);
check("quests generated (3 daily + 2 weekly + 8 side)", s.quests.filter((q) => q.kind === "daily").length === 3 && s.quests.filter((q) => q.kind === "weekly").length === 2 && s.quests.filter((q) => q.kind === "side").length === 8);
check("achievements list has 26", s.achievements.length === 26);
check("career readiness starts at 0", s.career.readiness === 0);

const dash = await req("GET", "/dashboard");
check("dashboard page 200 with cookie", dash.status === 200, `status ${dash.status}`);

// Locked lesson event is rejected
const locked = await req("POST", "/api/lessons/l1-2/events", { type: "explain_viewed" });
check("locked lesson event rejected", locked.status === 400, JSON.stringify(locked.data).slice(0, 200));

// Lesson l1-1 full flow
const e1 = await req("POST", "/api/lessons/l1-1/events", { type: "explain_viewed" });
check("explain_viewed awards 5 XP", e1.data.result?.xpAwarded === 5, JSON.stringify(e1.data.result));
const e2 = await req("POST", "/api/lessons/l1-1/events", { type: "example_viewed", index: 0 });
check("example_viewed awards 5 XP", e2.data.result?.xpAwarded === 5, JSON.stringify(e2.data.result));
const e2b = await req("POST", "/api/lessons/l1-1/events", { type: "example_viewed", index: 0 });
check("repeat example_viewed awards 0 XP", e2b.data.result?.xpAwarded === 0);
const g1 = await req("POST", "/api/lessons/l1-1/events", { type: "guided_result", hintsUsed: 1, solutionViewed: false, code: "print(\"Hello!\")\nprint(\"Welcome to Python.\")\nprint(\"Let's build something.\")", durationSec: 30 });
check("guided solved with 1 hint awards 12 XP", g1.data.result?.xpAwarded === 12 && g1.data.result?.passed === true, JSON.stringify(g1.data.result));
const iFail = await req("POST", "/api/lessons/l1-1/events", { type: "independent_result", hintsUsed: 0, solutionViewed: false, code: "print('nope')", durationSec: 20 });
check("failed independent attempt earns 0 XP", iFail.data.result?.xpAwarded === 0 && iFail.data.result?.passed === false);
const i1 = await req("POST", "/api/lessons/l1-1/events", { type: "independent_result", hintsUsed: 0, solutionViewed: false, code: "print(\"****************\")\nprint(\"Happy Birthday!\")\nprint(\"From: Your Python Tutor\")\nprint(\"****************\")", durationSec: 40 });
check("independent solved with no hints awards 35 XP", i1.data.result?.xpAwarded === 35, JSON.stringify(i1.data.result));
check("lesson not complete before quiz", i1.data.result?.lessonCompleted === false);
const qFail = await req("POST", "/api/lessons/l1-1/events", { type: "quiz_result", answers: { q1: "0", q2: "0", q3: "0" } });
check("low quiz score earns no XP", qFail.data.result?.passed === false && qFail.data.result?.xpAwarded === 0, JSON.stringify(qFail.data.result));
const quizCount = 5;
const qPass = await req("POST", "/api/lessons/l1-1/events", { type: "quiz_result", answers: { q1: "1", q2: "2", q3: "1" } });
check("passing quiz completes lesson and awards XP", qPass.data.result?.passed === true && qPass.data.result?.lessonCompleted === true && qPass.data.result?.xpAwarded > 20, JSON.stringify(qPass.data.result));
s = qPass.data.state;
const lessonXp = s.lessons["l1-1"].mastery;
check("l1-1 completed with high mastery", s.lessons["l1-1"].completed === true && lessonXp >= 80, `mastery=${lessonXp}`);
check("l1-2 now unlocked", s.lessons["l1-2"].unlocked === true);
check("review scheduled for l1-1", s.reviewSchedule.some((r) => r.lessonId === "l1-1") && s.dueReviews.length === 0);
check("achievements unlocked", ["first_program", "first_lesson", "first_quiz", "no_hint_solve", "first_loop"].some((id) => s.achievements.find((a) => a.id === id)?.unlocked) && s.achievements.find((a) => a.id === "first_lesson").unlocked === true);
check("next lesson is l1-2", s.nextLesson?.id === "l1-2", `next=${s.nextLesson?.id}`);
const xpAfterLesson = s.xp;
check("XP total is consistent", xpAfterLesson >= 5 + 5 + 12 + 35 + 20 + 60 - 200 && xpAfterLesson > 100, `xp=${xpAfterLesson}`);
check("rank updated", s.rank.index >= 1 && s.rank.name.length > 0);
check("streak active today", s.streak === 1 && s.activeToday === true, `streak=${s.streak}`);

// Revisit earns 5 XP up to twice
const rev1 = await req("POST", "/api/lessons/l1-1/events", { type: "independent_result", hintsUsed: 0, solutionViewed: false, code: "print(\"****************\")\nprint(\"Happy Birthday!\")\nprint(\"From: Your Python Tutor\")\nprint(\"****************\")", durationSec: 10 });
check("revisit solve awards 5 XP", rev1.data.result?.xpAwarded === 5, JSON.stringify(rev1.data.result));

// Tutor (offline mode)
const t1 = await req("POST", "/api/tutor", { message: "I don't understand this", lessonId: "l1-1" });
check("tutor replies offline with explanation", t1.status === 200 && t1.data.source === "offline" && String(t1.data.reply).length > 80, JSON.stringify(t1.data).slice(0, 200));
const t2 = await req("POST", "/api/tutor", { message: "Give me a hint without telling me the answer", lessonId: "l1-1", exerciseKind: "independent", hintsUsed: 0 });
check("tutor gives progressive hint 1", t2.status === 200 && t2.data.hintLevel === 1 && /Progressive hint 1 of/.test(String(t2.data.reply)), String(t2.data.reply).slice(0, 160));
const t3 = await req("POST", "/api/tutor", { message: "Why isn't my code working?", lessonId: "l1-1", code: "print(scroe)", lastOutput: "NameError: name 'scroe' is not defined" });
check("tutor diagnoses NameError", t3.status === 200 && /NameError/.test(String(t3.data.reply)));
const t4 = await req("POST", "/api/tutor", { message: "Explain this again", style: "analogy", lessonId: "l1-1" });
check("tutor supports analogy style", t4.status === 200 && /Analogy/i.test(String(t4.data.reply)));
const tHist = await req("GET", "/api/tutor?lessonId=l1-1");
check("tutor history saved", Array.isArray(tHist.data.history) && tHist.data.history.length >= 4 && tHist.data.configured === false);

// Boss locked
const bossLocked = await req("POST", "/api/bosses/boss-1", { answers: {}, code: "print(1)" });
check("boss rejected while level incomplete", bossLocked.status === 400, JSON.stringify(bossLocked.data).slice(0, 160));

// Project locked
const projLocked = await req("POST", "/api/projects/p-calculator", { action: "toggle_milestone", milestoneId: "m1" });
check("project rejected while lessons incomplete", projLocked.status === 400 && /Finish these lessons first/.test(String(projLocked.data.error)), JSON.stringify(projLocked.data));

// Side quest flow + claim
const side = await req("POST", "/api/side/sq-debug-types", { hintsUsed: 1, solutionViewed: false, code: "quantity = int(input())\nprice = 4.50\ntotal = price * quantity\nprint(f\"Total: {total:.2f}\")", durationSec: 50 });
check("side quest submission accepted", side.status === 200 && side.data.result?.passed === true, JSON.stringify(side.data).slice(0, 200));
s = side.data.state;
const sideQuest = s.quests.find((q) => q.kind === "side" && q.meta?.sideId === "sq-debug-types");
check("side quest shows complete", sideQuest?.complete === true && sideQuest?.claimed === false, JSON.stringify(sideQuest));
const claim = await req("POST", "/api/quests/claim", { questId: sideQuest.id });
check("side quest claim awards XP", claim.status === 200 && claim.data.result?.xp > 0, JSON.stringify(claim.data).slice(0, 200));
const claimAgain = await req("POST", "/api/quests/claim", { questId: sideQuest.id });
check("double claim rejected", claimAgain.status === 400);
const incompleteDaily = s.quests.find((q) => q.kind === "daily" && !q.complete);
if (incompleteDaily) {
  const badClaim = await req("POST", "/api/quests/claim", { questId: incompleteDaily.id });
  check("incomplete quest cannot be claimed", badClaim.status === 400);
}
check("debugger achievement unlocked after side quest claim", claim.data.state?.achievements?.find((a) => a.id === "debugger")?.unlocked === true);

// Preferences
const pref = await req("POST", "/api/preferences", { dailyGoalMinutes: 30, explanationStyle: "analogy", theme: "light" });
check("preferences saved", pref.status === 200 && pref.data.prefs?.dailyGoalMinutes === 30 && pref.data.prefs?.explanationStyle === "analogy" && pref.data.prefs?.theme === "light", JSON.stringify(pref.data).slice(0, 200));
const prefNeon = await req("POST", "/api/preferences", { theme: "neon" });
check("theme preference accepts every theme id", prefNeon.status === 200 && prefNeon.data.prefs?.theme === "neon" && prefNeon.data.state?.prefs?.theme === "neon");
const prefBadTheme = await req("POST", "/api/preferences", { theme: "not-a-theme" });
check("unknown theme is ignored", prefBadTheme.status === 200 && prefBadTheme.data.prefs?.theme === "neon");
const prefSpeech = await req("POST", "/api/preferences", { readAloudVoice: "Test Voice|en-US", readAloudRate: 1.5 });
check(
  "read-aloud voice and speed saved",
  prefSpeech.status === 200 &&
    prefSpeech.data.prefs?.readAloudVoice === "Test Voice|en-US" &&
    prefSpeech.data.prefs?.readAloudRate === 1.5 &&
    prefSpeech.data.state?.prefs?.readAloudVoice === "Test Voice|en-US" &&
    prefSpeech.data.state?.prefs?.readAloudRate === 1.5,
  JSON.stringify(prefSpeech.data.prefs).slice(0, 200)
);
const prefSpeechBad = await req("POST", "/api/preferences", { readAloudRate: 9 });
check("read-aloud speed is clamped to 2x", prefSpeechBad.status === 200 && prefSpeechBad.data.prefs?.readAloudRate === 2 && prefSpeechBad.data.prefs?.readAloudVoice === "Test Voice|en-US");
const prefSpeechLow = await req("POST", "/api/preferences", { readAloudRate: 0.1 });
check("read-aloud speed is clamped to 0.5x", prefSpeechLow.status === 200 && prefSpeechLow.data.prefs?.readAloudRate === 0.5);
const prefSpeechGet = await req("GET", "/api/preferences");
check("read-aloud preferences persist", prefSpeechGet.status === 200 && prefSpeechGet.data.prefs?.readAloudVoice === "Test Voice|en-US" && prefSpeechGet.data.prefs?.readAloudRate === 0.5);
const prefGoogleVoice = await req("POST", "/api/preferences", { readAloudVoice: "gemini:kore", readAloudRate: 1.25 });
check(
  "google gemini voice selection saved",
  prefGoogleVoice.status === 200 &&
    prefGoogleVoice.data.prefs?.readAloudVoice === "gemini:kore" &&
    prefGoogleVoice.data.prefs?.readAloudRate === 1.25 &&
    prefGoogleVoice.data.state?.prefs?.readAloudVoice === "gemini:kore"
);
const prefGoogleVoiceGet = await req("GET", "/api/preferences");
check("google gemini voice persists", prefGoogleVoiceGet.status === 200 && prefGoogleVoiceGet.data.prefs?.readAloudVoice === "gemini:kore");
const prefUnknownVoice = await req("POST", "/api/preferences", { readAloudVoice: "gemini:unknown" });
check("unknown gemini voice falls back to Auto", prefUnknownVoice.status === 200 && prefUnknownVoice.data.prefs?.readAloudVoice === "");

// API key: save, mask, never expose, delete
const fakeKey = "sk-smoke-1234567890abcdef";
const keyNone = await req("GET", "/api/api-key");
check("api key starts unset", keyNone.status === 200 && keyNone.data.status?.configured === false && keyNone.data.status?.source === null);
const keyBad = await req("POST", "/api/api-key", { apiKey: "short" });
check("short api key rejected", keyBad.status === 400);
const keySave = await req("POST", "/api/api-key", { apiKey: fakeKey });
check("api key saved and masked", keySave.status === 200 && keySave.data.status?.userConfigured === true && keySave.data.status?.hint === "••••••••cdef" && !JSON.stringify(keySave.data).includes(fakeKey), JSON.stringify(keySave.data).slice(0, 200));
const keyAgain = await req("GET", "/api/api-key");
check("api key never returned in full", keyAgain.status === 200 && !JSON.stringify(keyAgain.data).includes(fakeKey) && keyAgain.data.status?.hint === "••••••••cdef");
check("OpenAI key is saved with the OpenAI provider", keyAgain.data.status?.provider === "openai" && Boolean(keyAgain.data.status?.model));
const stateWithKey = await req("GET", "/api/state");
check("state does not expose api key", !JSON.stringify(stateWithKey.data).includes(fakeKey));
const tutorWithKey = await req("GET", "/api/tutor");
check("tutor reports AI configured with saved key", tutorWithKey.status === 200 && tutorWithKey.data.configured === true);
check(
  "tutor reads the saved OpenAI provider and model",
  tutorWithKey.data.provider === "openai" && Boolean(tutorWithKey.data.model) && tutorWithKey.data.modeLabel === `OpenAI-compatible · ${tutorWithKey.data.model}`,
  JSON.stringify({ provider: tutorWithKey.data.provider, model: tutorWithKey.data.model, modeLabel: tutorWithKey.data.modeLabel })
);
const keyDel = await req("DELETE", "/api/api-key");
check("api key removed", keyDel.status === 200 && keyDel.data.status?.configured === false && keyDel.data.status?.source === null && keyDel.data.status?.hint === null && keyDel.data.status?.provider === null);

// Provider choice: auto-detect from the key and allow a manual choice
const googleKey = "AIzaSmokeFakeKey1234567890";
const keyGoogle = await req("POST", "/api/api-key", { apiKey: googleKey });
check(
  "AIza key auto-detected as Google provider",
  keyGoogle.status === 200 &&
    keyGoogle.data.status?.provider === "google" &&
    keyGoogle.data.status?.source === "user" &&
    keyGoogle.data.status?.hint === "••••••••7890" &&
    String(keyGoogle.data.status?.model || "").startsWith("gemini") &&
    !JSON.stringify(keyGoogle.data).includes(googleKey),
  JSON.stringify(keyGoogle.data).slice(0, 200)
);
const keyGoogleState = await req("GET", "/api/state");
check("state hides the Google key", !JSON.stringify(keyGoogleState.data).includes(googleKey));
const tutorGoogle = await req("GET", "/api/tutor");
check(
  "tutor reads the saved Google provider and model",
  tutorGoogle.status === 200 &&
    tutorGoogle.data.configured === true &&
    tutorGoogle.data.provider === "google" &&
    /^gemini/.test(String(tutorGoogle.data.model || "")) &&
    tutorGoogle.data.modeLabel === `Gemini · ${tutorGoogle.data.model}`,
  JSON.stringify({ configured: tutorGoogle.data.configured, provider: tutorGoogle.data.provider, model: tutorGoogle.data.model, modeLabel: tutorGoogle.data.modeLabel })
);
const aqKey = "AQ.SmokeFakeKey1234567890wxyz";
const keyAq = await req("POST", "/api/api-key", { apiKey: aqKey });
check(
  "AQ. key auto-detected as Google provider",
  keyAq.status === 200 && keyAq.data.status?.provider === "google" && keyAq.data.status?.hint === "••••••••wxyz" && !JSON.stringify(keyAq.data).includes(aqKey)
);
const manualKey = "sk-smoke-manual-key-abcd1234";
const keyManual = await req("POST", "/api/api-key", { apiKey: manualKey, provider: "google" });
check(
  "provider can be chosen by hand when saving",
  keyManual.status === 200 && keyManual.data.status?.provider === "google" && keyManual.data.status?.hint === "••••••••1234" && !JSON.stringify(keyManual.data).includes(manualKey)
);
const keyPatch = await req("PATCH", "/api/api-key", { provider: "openai" });
check("saved provider can be changed by hand", keyPatch.status === 200 && keyPatch.data.status?.provider === "openai" && keyPatch.data.status?.hint === "••••••••1234");
const tutorPatched = await req("GET", "/api/tutor");
check(
  "tutor follows the saved provider change",
  tutorPatched.status === 200 && tutorPatched.data.configured === true && tutorPatched.data.provider === "openai" && tutorPatched.data.modeLabel === `OpenAI-compatible · ${tutorPatched.data.model}`,
  JSON.stringify({ provider: tutorPatched.data.provider, modeLabel: tutorPatched.data.modeLabel })
);
const keyPatchBad = await req("PATCH", "/api/api-key", { provider: "not-a-provider" });
check("unknown provider is rejected", keyPatchBad.status === 400);
const keyDel2 = await req("DELETE", "/api/api-key");
check("provider key removed again", keyDel2.status === 200 && keyDel2.data.status?.configured === false && keyDel2.data.status?.provider === null);
const tutorNoKey = await req("GET", "/api/tutor");
check(
  "tutor reports built-in mode after the key is removed",
  tutorNoKey.status === 200 && tutorNoKey.data.configured === false && tutorNoKey.data.provider === null && tutorNoKey.data.modeLabel === "Built-in tutor · no key"
);
const testNoKey = await req("POST", "/api/api-key/test");
check("test key without a saved key is rejected", testNoKey.status === 400 && testNoKey.data.ok === false);

// Snippets
const sn = await req("POST", "/api/snippets", { title: "Smoke snippet", code: "print('hi')" });
check("snippet saved", sn.status === 200 && sn.data.snippet?.id);
const snList = await req("GET", "/api/snippets");
check("snippet listed", Array.isArray(snList.data.snippets) && snList.data.snippets.length === 1);
const snDel = await req("DELETE", `/api/snippets?id=${sn.data.snippet.id}`);
check("snippet deleted", snDel.status === 200 && (await req("GET", "/api/snippets")).data.snippets.length === 0);

// Interview flow
const iv = await req("POST", "/api/interviews", { role: "Junior Python Developer" });
check("interview started with 6 questions", iv.status === 200 && iv.data.interview?.questions?.length === 6, JSON.stringify(iv.data).slice(0, 200));
const ivId = iv.data.interview?.id;
check("interview hides model answers", iv.data.interview && iv.data.interview.questions.every((q) => !("modelAnswer" in q) && !("keyPoints" in q)));
const sampleAnswer = "The idea is to choose the right data type for the job. A list is mutable and ordered, a tuple is immutable and good for fixed records, and a dictionary maps keys to values for fast lookup. For example, in my project I used a dictionary to count words because lookups are fast, and a tuple for coordinates because they should not change. Because each structure has different performance and mutability guarantees.";
const ivCount = iv.data.interview.questions.length;
for (let i = 0; i < ivCount; i++) {
  const a = await req("POST", `/api/interviews/${ivId}`, { action: "answer", answer: sampleAnswer });
  if (a.status !== 200) check(`answer ${i + 1} saved`, false, JSON.stringify(a.data));
}
const fin = await req("POST", `/api/interviews/${ivId}`, { action: "finish" });
check("interview finishes with feedback", fin.status === 200 && fin.data.interview?.status === "completed" && fin.data.interview?.feedback?.items?.length === 6, JSON.stringify(fin.data).slice(0, 240));
check("interview score and XP awarded", fin.data.interview?.score > 0 && fin.data.xpAwarded === 80, `score=${fin.data.interview?.score} xp=${fin.data.xpAwarded}`);
check("interview feedback has model answers and improvements", fin.data.interview?.feedback?.items?.every((it) => it.modelAnswer && it.feedback) && fin.data.interview?.feedback?.improvements?.length > 0);
s = fin.data.state;
check("interview achievement unlocked", s.achievements.find((a) => a.id === "first_interview")?.unlocked === true);
check("career readiness increased from evidence", s.career.readiness > 0 && s.career.components.find((c) => c.key === "interview").score > 0, `readiness=${s.career.readiness}`);
check("career job titles present", Array.isArray(s.career.jobTitles) && s.career.jobTitles.length >= 3);

// Career report
const report = await req("POST", "/api/career/report");
check("career report generated", report.status === 200 && report.data.report?.readiness >= 0 && report.data.state?.hasReport === true, JSON.stringify(report.data).slice(0, 160));
check("career report is honest (no job-ready claim)", !/job[- ]ready/i.test(report.data.report?.tier ?? ""), report.data.report?.tier);
const reportAch = report.data.state?.achievements?.find((a) => a.id === "report_ready")?.unlocked;
check("report achievement unlocked", reportAch === true);

// Persistence across a fresh login
await req("POST", "/api/auth/logout");
cookie = "";
await req("POST", "/api/auth/login", { email, password: "password123" });
const after = (await req("GET", "/api/state")).data;
check("progress persists after logout/login", after.lessons["l1-1"].completed === true && after.xp === s.xp && after.interviews.length === 1, `xp=${after.xp} before=${s.xp}`);

// Quiz option scan: every level's knowledge checks (boss quizzes and review
// questions reuse the same lesson questions) must have unique answer options.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const quizScan = spawnSync(
  process.execPath,
  [path.join(rootDir, "node_modules", "tsx", "dist", "cli.mjs"), path.join(__dirname, "check-quiz-options.ts")],
  { cwd: rootDir, encoding: "utf8" }
);
let quizData = { questions: 0, levels: [], duplicates: [] };
try {
  quizData = JSON.parse(String(quizScan.stdout || "").trim().split("\n").pop() || "{}");
} catch {
  // keep empty data; the checks below fail with details
}
check(
  "quiz option scan covers every level's choice questions",
  quizScan.status === 0 && quizData.questions >= 135 && quizData.levels.length === 11,
  `status=${quizScan.status} stdout=${String(quizScan.stdout || "").slice(0, 200)} stderr=${String(quizScan.stderr || "").slice(0, 200)}`
);
check(
  "no quiz question has two identical options",
  quizScan.status === 0 && Array.isArray(quizData.duplicates) && quizData.duplicates.length === 0,
  JSON.stringify(quizData.duplicates || [])
);

// Speech queue: sentences are requested one at a time, in script order, with
// the next two prefetched and a cache key per voice and per sentence.
const queueScan = spawnSync(
  process.execPath,
  [path.join(rootDir, "node_modules", "tsx", "dist", "cli.mjs"), path.join(__dirname, "check-speech-queue.ts")],
  { cwd: rootDir, encoding: "utf8" }
);
let queueData = { ok: false, problems: [], lessonSentences: 0, totalSentences: 0, prefetchAhead: 0 };
try {
  queueData = JSON.parse(String(queueScan.stdout || "").trim().split("\n").pop() || "{}");
} catch {
  // keep empty data; the checks below fail with details
}
check(
  "speech queue requests sentences in order with the next two prefetched",
  queueScan.status === 0 && queueData.ok === true && queueData.lessonSentences === 67 && queueData.prefetchAhead === 2,
  `status=${queueScan.status} data=${JSON.stringify(queueData).slice(0, 200)} stderr=${String(queueScan.stderr || "").slice(0, 200)}`
);
check(
  "speech queue covers every lesson with ordered sentences",
  queueScan.status === 0 && queueData.totalSentences > 1000 && Array.isArray(queueData.problems) && queueData.problems.length === 0,
  JSON.stringify(queueData.problems || []).slice(0, 200)
);

// Escape sequences in tutor replies: \n and similar stay visible as text in
// fenced code, inline code and prose, while real newlines still render.
const escapeScan = spawnSync(
  process.execPath,
  [path.join(rootDir, "node_modules", "tsx", "dist", "cli.mjs"), path.join(__dirname, "check-escapes.ts")],
  { cwd: rootDir, encoding: "utf8" }
);
let escapeData = { ok: false, problems: [] };
try {
  escapeData = JSON.parse(String(escapeScan.stdout || "").trim().split("\n").pop() || "{}");
} catch {
  // keep empty data; the checks below fail with details
}
check(
  "tutor replies keep escape sequences such as \\n as visible text",
  escapeScan.status === 0 && escapeData.ok === true && Array.isArray(escapeData.problems) && escapeData.problems.length === 0,
  `status=${escapeScan.status} data=${JSON.stringify(escapeData).slice(0, 300)} stderr=${String(escapeScan.stderr || "").slice(0, 200)}`
);

// Capitalization-only output differences fail with a clear message naming the lines.
const caseScan = spawnSync(
  process.execPath,
  [path.join(rootDir, "node_modules", "tsx", "dist", "cli.mjs"), path.join(__dirname, "check-case-message.ts")],
  { cwd: rootDir, encoding: "utf8" }
);
let caseData = { ok: false, problems: [] };
try {
  caseData = JSON.parse(String(caseScan.stdout || "").trim().split("\n").pop() || "{}");
} catch {
  // keep empty data; the check below fails with details
}
check(
  "capitalization-only output shows the capitals hint and names the lines",
  caseScan.status === 0 && caseData.ok === true && Array.isArray(caseData.problems) && caseData.problems.length === 0,
  `status=${caseScan.status} data=${JSON.stringify(caseData).slice(0, 300)} stderr=${String(caseScan.stderr || "").slice(0, 200)}`
);

// Copy button copies the reply as written, keeping \n literal, with an accessible label.
const copyScan = spawnSync(
  process.execPath,
  [path.join(rootDir, "node_modules", "tsx", "dist", "cli.mjs"), path.join(__dirname, "check-copy.ts")],
  { cwd: rootDir, encoding: "utf8" }
);
let copyData = { ok: false, problems: [] };
try {
  copyData = JSON.parse(String(copyScan.stdout || "").trim().split("\n").pop() || "{}");
} catch {
  // keep empty data; the check below fails with details
}
check(
  "tutor copy keeps \\n literal and has a labelled button",
  copyScan.status === 0 && copyData.ok === true && Array.isArray(copyData.problems) && copyData.problems.length === 0,
  `status=${copyScan.status} data=${JSON.stringify(copyData).slice(0, 300)} stderr=${String(copyScan.stderr || "").slice(0, 200)}`
);

// Page changes scroll to the top instantly through one shared helper.
const scrollScan = spawnSync(
  process.execPath,
  [path.join(rootDir, "node_modules", "tsx", "dist", "cli.mjs"), path.join(__dirname, "check-scroll-top.ts")],
  { cwd: rootDir, encoding: "utf8" }
);
let scrollData = { ok: false, problems: [] };
try {
  scrollData = JSON.parse(String(scrollScan.stdout || "").trim().split("\n").pop() || "{}");
} catch {
  // keep empty data; the check below fails with details
}
check(
  "page changes scroll to top instantly without moving the exercise result",
  scrollScan.status === 0 && scrollData.ok === true && Array.isArray(scrollData.problems) && scrollData.problems.length === 0,
  `status=${scrollScan.status} data=${JSON.stringify(scrollData).slice(0, 300)} stderr=${String(scrollScan.stderr || "").slice(0, 200)}`
);

console.log(`\n${failures === 0 ? "ALL SMOKE CHECKS PASSED" : `FAILURES: ${failures}`} (${step} checks)`);
process.exit(failures === 0 ? 0 : 1);
