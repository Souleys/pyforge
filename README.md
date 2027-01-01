# PyForge — Learn Python from zero to career-ready

A full, working gamified Python school: scaffolded lessons, real Python execution in the browser,
an always-available tutor, mastery-gated progression, spaced review, projects, mock interviews,
and a career-readiness report based on demonstrated evidence.

## Quick start

```bash
npm install
npm run build:worker   # copies Pyodide to public/pyodide/ and generates public/pyodide-worker.js
npm run dev            # http://127.0.0.1:3000
```

`npm run build:worker` also runs automatically before `npm run dev` and `npm run build`. The Pyodide
runtime and worker are generated files and are not committed.

Create an account on the register page and start at Level 1, Lesson 1. Progress is stored per user
in a local SQLite database (`data/pyforge.db`), so it survives refreshes, logout, and other devices
using the same server. On first run the app creates an empty database with no accounts. The database,
backups, `.env` files and saved keys stay local and are not committed. Saved user API keys are
encrypted in the database with AES-256-GCM.

Optional checks:

```bash
npm run typecheck      # TypeScript
npm run validate       # runs the whole curriculum against real CPython (Pyodide in Node)
npm run build:worker   # copies Pyodide assets and regenerates the worker after harness changes
node scripts/smoke.mjs # end-to-end API smoke test (needs the dev server running)
npm run build && npm start
```

## What is included

- **47 lessons across 12 stages** (`lib/curriculum/level*.ts` and `level-extra.ts`), every lesson following the 7-stage
  teaching method: Explain → Demonstrate → Guided practice → Independent practice → Knowledge check →
  Reinforcement (remediation + easier exercise) → Progression.
- **39 quizzes / 135 graded exercises** (guided, independent, easier, boss challenges, side quests)
  with visible and hidden test cases.
- **Real Python execution**: Pyodide (CPython compiled to WebAssembly) loaded from `public/pyodide/`
  in a module Web Worker (`public/pyodide-worker.js`, generated from `lib/python-harness.ts`).
  Code runs inside the WASM sandbox; infinite loops are cut off by a hard timeout and the worker is
  restarted. No code is executed on the server.
- **Interactive coding environment**: CodeMirror editor with syntax highlighting and line numbers,
  Run with stdin, Check against tests, reset, progressive hints, worked solutions, and work-in-progress
  persisted in `localStorage` per exercise.
- **Tutor** (`lib/tutor.ts`, `components/tutor-dock.tsx`): available on every page. With an AI key it
  is a full LLM tutor that sees the current lesson, exercise, your code, and your last output. Without
  a key a clearly labelled rule-based tutor answers from lesson content, the hint ladder, error
  diagnosis, and explanation styles (simple, analogy, step-by-step, technical, more examples).
- **Mastery and progression** (`lib/progress.ts`): a lesson completes only when guided practice is
  solved, independent practice is solved, and the knowledge check is passed at 70%+. Lessons unlock
  only when prerequisites are complete. Mastery weights guided/independent solving, quiz score,
  examples and reading; XP pays far more for solving without hints or solutions.
- **Gamification** (`lib/gamification.ts`): XP with unique sources, 10 ranks, 26 achievements with
  automatic unlocks, daily and weekly quests, 8 side quests, 10 timed boss assessments (mixed quiz +
  coding challenge), and a visual progression map.
- **Spaced repetition**: completed lessons enter a review schedule (1 day, then growing intervals);
  due reviews have a mixed quiz that reschedules the lesson and awards XP.
- **Projects** (`lib/curriculum/projects*.ts`): 17 level projects and 7 Level 11 capstones with
  requirements, planning, architecture, milestones, testing/debugging/docs/GitHub guidance, repository
  link, reflection notes, and a final evaluation checklist.
- **Career preparation** (`lib/career.ts`, `lib/interviews.ts`): Level 12 lessons, mock interviews for
  three role tracks (Python, Backend, QA) with scoring, feedback, and model answers, and a
  career-readiness report built from seven evidence components (core mastery 25, independent solving
  15, projects 20, assessments 10, professional practices 10, interviews 15, portfolio 5). Readiness is
  never derived from lesson completion alone; the final rank "Career Ready" additionally requires
  evidence thresholds.

## External services and keys

Everything works without any external service except the full AI tutor and AI interview scoring.

| Feature | Without a key | With a key |
| --- | --- | --- |
| Tutor | Built-in rule-based tutor (labelled) | Full AI tutor via any OpenAI-compatible API or Google AI Studio (Gemini) |
| Mock interviews | Deterministic rubric + model answers | AI interviewer scores each answer |

Set these in `.env.local` (see `.env.example`):

- `AI_API_KEY` (or `OPENAI_API_KEY`) — required for AI mode
- `AI_PROVIDER` — `openai` or `google`; empty auto-detects (`AIza…` and `AQ.…` keys are Gemini keys)
- `AI_BASE_URL` — default `https://api.openai.com/v1`
- `AI_MODEL` — default `gpt-4o-mini`
- `GEMINI_BASE_URL` — default `https://generativelanguage.googleapis.com/v1beta`
- `GEMINI_MODEL` — default `gemini-3.5-flash-lite`
- `GEMINI_TTS_MODEL` — default `gemini-2.5-flash-preview-tts` (optional natural read-aloud voice, used only when a Google voice is chosen and a Google key works)
- `KEY_ENCRYPTION_KEY` — optional secret that encrypts saved user API keys in the database (for example from `openssl rand -base64 32`). If it is empty, the app generates `data/.pyforge-key-secret` (inside `DATA_DIR`). Keep this secret and back it up with the database: keys encrypted with a different secret cannot be read, and users must save their key again.

Users can also save their own AI provider key in Profile (OpenAI compatible or Google AI Studio / Gemini). The key card has a **Test key** button. Read-aloud uses the open-source Kokoro-82M voice in the browser (about 92 MB on first Listen, then cached). Inference runs on WASM with the 8-bit model, which is the path that produces intelligible English. The device voice is only a fallback while that model downloads or on browsers that cannot run it.

No database server, auth provider or payment service is needed. For hosted deployments, set
`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to store data in Supabase Postgres (apply
`supabase/schema.sql` once). Locally, when `SUPABASE_URL` is empty, data stays in Node's built-in
`node:sqlite` database at `data/pyforge.db` (or `DATA_DIR`). Authentication is custom scrypt
password hashing with random session tokens in an httpOnly cookie.

## Architecture

```
app/                    App Router pages and API route handlers
  (app)/                Authenticated area: dashboard, learn, review, quests, bosses,
                        projects, career, interview, lab, profile
  api/                  auth, state, preferences, lessons/[id]/events|review, projects,
                        bosses, side, quests/claim, tutor, interviews, career/report, snippets
components/             App provider (state + toasts + tutor), shell, lesson player,
                        exercise panel, quiz, tutor dock, editor, UI helpers
lib/
  curriculum/           Plain-data content: levels, lessons, projects, bosses, side quests,
                        specializations, interview questions
  db.ts                 SQLite schema + helpers
  auth.ts               Password hashing, sessions, password change, requireApiUser
  rate-limit.ts         In-memory limits for sign-in, registration and password change
  key-cipher.ts         AES-256-GCM encryption for saved user API keys
  progress.ts           Events, mastery, completion, reviews, full state assembly
  gamification.ts       XP rules, ranks, achievements, mastery formula, streaks
  xp.ts, quests.ts, achievements.ts
  actions.ts            Project actions, boss submission, side quests, career report
  career.ts             Career-readiness scoring
  interviews.ts         Mock interview flow and scoring
  ai.ts, tutor.ts       AI client and tutor (AI + offline fallback)
  runner.ts             Browser client for the Python worker
  python-harness.ts     Python runner code shared with the validator
public/
  pyodide/              Pyodide runtime assets (CPython WebAssembly)
  pyodide-worker.js     Generated worker embedding the harness
scripts/
  validate.ts           Curriculum validator using the same harness in Node
  build-worker.ts       Builds the worker from lib/python-harness.ts
```

### Adding content

Curriculum content is plain data. Add a lesson to the appropriate `lib/curriculum/level*.ts` array
(following the `Lesson` type in `lib/curriculum/types.ts`), then run `npm run validate` to check that
every example, exercise, starter, solution and hidden test behaves correctly against real Python.
Projects, bosses and side quests follow the same pattern in their files.

## License

PyForge is released under the MIT License. See [LICENSE](LICENSE). You can use, copy, modify,
merge, publish, distribute, sublicense and sell copies of the project, as long as you keep the
copyright notice and license text with it.

## Notes and limits

- The browser runtime ships the Python standard library. Third-party packages such as NumPy or Pandas
  are not preinstalled; Level 10 lessons that mention them teach the concepts and patterns rather than
  executing them.
- Mock interview answers are typed (no microphone/audio). AI mode requires an API key; topic and
  Level 12 lessons cover presenting answers verbally.
- "Study reminders" are in-app reminders only; email delivery is not configured.
- Sign-in, registration and password-change requests are rate limited in memory per server process.
  Limits reset when the server restarts. Passwords can be changed in Profile; a change signs out
  other devices.
- XP, mastery and readiness values are server-computed from recorded evidence. Quizzes are graded on the server. Coding checks are re-run on the server with Pyodide; the browser still runs Python for practice. Hidden tests, quiz answers and solutions are not shipped to the page.
- Password reset and email verification need `APP_URL`, `MAIL_FROM` and either `BREVO_API_KEY` or `RESEND_API_KEY`. `MAIL_FROM` must be a sender verified in Brevo. A rejected send is logged with the provider status and response body. Apply `supabase/migrations/20270101_review_features.sql` and `supabase/migrations/20270102_verify_streak.sql` on the hosted database before using the new tables.
