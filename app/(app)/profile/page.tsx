"use client";

import { useEffect, useState } from "react";
import { Save, LogOut, Flame, Zap, Clock, BookOpen, Check, Lock } from "lucide-react";
import { useApp } from "@/components/app-context";
import ThemePicker from "@/components/theme-picker";
import ApiKeyPanel from "@/components/api-key-panel";
import ChangePasswordPanel from "@/components/change-password-panel";
import { useVoices } from "@/components/read-aloud";
import { PageLoader, Pill, ProgressBar, AchIcon, fmtMinutes, timeAgo } from "@/components/ui";
import { SPEECH_RATES, pickBestVoice } from "@/lib/speech";
import { GEMINI_VOICES, geminiVoiceDisplayName, geminiVoiceValue, parseGeminiVoice } from "@/lib/providers";
import type { PreferencesView } from "@/lib/types";

export default function ProfilePage() {
  const { state, post, toast, setTheme, logout } = useApp();
  const [form, setForm] = useState<PreferencesView | null>(null);
  const [saving, setSaving] = useState(false);
  const { status: voiceStatus, voices } = useVoices();

  // Fill the form once when the account data arrives. Later updates (for example
  // a theme change applied at once) must not overwrite edits that are not saved yet.
  useEffect(() => {
    if (state && form === null) setForm(state.prefs);
  }, [state, form]);

  // The theme can also change from the sidebar picker, so keep this field in
  // line with the saved theme without touching edits in the other fields.
  useEffect(() => {
    if (state && form && form.theme !== state.prefs.theme) {
      setForm((prev) => (prev ? { ...prev, theme: state.prefs.theme } : prev));
    }
  }, [state?.prefs.theme]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!state || !form) return <PageLoader />;

  const browserLang = typeof navigator !== "undefined" ? navigator.language : "en-US";
  const autoVoice = pickBestVoice(voices, browserLang);
  const chosenGeminiVoice = parseGeminiVoice(form.readAloudVoice);
  const savedVoiceMissing =
    Boolean(form.readAloudVoice) &&
    !chosenGeminiVoice &&
    !GEMINI_VOICES.some((v) => geminiVoiceValue(v.id) === form.readAloudVoice) &&
    !voices.some((v) => v.voiceURI === form.readAloudVoice);

  const save = async () => {
    if (saving) return;
    setSaving(true);
    const r = await post("/api/preferences", {
      dailyGoalMinutes: Number(form.dailyGoalMinutes),
      pace: form.pace,
      reminders: form.reminders,
      explanationStyle: form.explanationStyle,
      difficulty: form.difficulty,
      sessionMinutes: Number(form.sessionMinutes),
      theme: form.theme,
      readAloudVoice: form.readAloudVoice,
      readAloudRate: Number(form.readAloudRate),
    });
    setSaving(false);
    if (!r.ok) {
      toast(r.error ?? "Could not save preferences.", "error");
      return;
    }
    toast("Preferences saved.", "success");
  };

  const unlockedAchievements = state.achievements.filter((a) => a.unlocked);
  const lockedAchievements = state.achievements.filter((a) => !a.unlocked);

  // Last 28 days activity strip
  const byDay = new Map(state.activity.map((a) => [a.day, a]));
  const days: { day: string; seconds: number; xp: number }[] = [];
  for (let i = 27; i >= 0; i--) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const a = byDay.get(key);
    days.push({ day: key, seconds: a?.seconds ?? 0, xp: a?.xp ?? 0 });
  }
  const maxSec = Math.max(60, ...days.map((d) => d.seconds));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Profile &amp; preferences</h1>
          <p className="mt-1 text-sm text-muted">
            {state.user.name} · {state.user.email} · member since {new Date(state.user.createdAt).toLocaleDateString()}
          </p>
        </div>
        <button type="button" onClick={logout} className="btn-ghost">
          <LogOut size={15} /> Sign out
        </button>
      </div>

      {/* Stats */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-4">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-muted"><span>Rank</span><Zap size={15} className="text-gold" /></div>
          <div className="mt-1 text-xl font-bold">{state.rank.name}</div>
          <div className="mt-1 text-xs text-muted">{state.xp.toLocaleString()} XP · rank {state.rank.index}/10</div>
          <ProgressBar className="mt-2" tone="gold" value={state.rank.nextXp ? ((state.xp - state.rank.minXp) / (state.rank.nextXp - state.rank.minXp)) * 100 : 100} />
          <div className="mt-1 text-[11px] text-muted">{state.rank.nextXp ? `${(state.rank.nextXp - state.xp).toLocaleString()} XP to rank ${state.rank.index + 1}` : "Highest rank reached"}</div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-muted"><span>Streak</span><Flame size={15} className="text-accent2" /></div>
          <div className="mt-1 text-2xl font-bold">{state.streak} day{state.streak === 1 ? "" : "s"}</div>
          <div className="mt-1 text-xs text-muted">Longest: {state.longestStreak} days · {state.activeToday ? "active today" : "not active yet today"}</div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-muted"><span>Study time</span><Clock size={15} className="text-accent" /></div>
          <div className="mt-1 text-2xl font-bold">{fmtMinutes(state.totalMinutes)}</div>
          <div className="mt-1 text-xs text-muted">{fmtMinutes(state.minutesToday)} today · goal {state.prefs.dailyGoalMinutes} min/day</div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-muted"><span>Curriculum</span><BookOpen size={15} className="text-accent" /></div>
          <div className="mt-1 text-2xl font-bold">{state.lessonsCompleted}/{state.totalLessons}</div>
          <div className="mt-1 text-xs text-muted">{state.quizzesPassed} quizzes passed · {state.projectsCompleted} projects · {state.bossesPassed} bosses</div>
        </div>
      </section>

      {/* Activity strip */}
      <section className="card p-5">
        <h2 className="font-bold">Last 28 days</h2>
        <div className="mt-3 flex items-end gap-1" aria-label="Daily study minutes, last 28 days">
          {days.map((d) => {
            const mins = Math.round(d.seconds / 60);
            return (
              <div key={d.day} className="group relative flex-1" title={`${d.day}: ${mins} min, ${d.xp} XP`}>
                <div className={`w-full rounded-t ${d.seconds > 0 ? "bg-accent" : "bg-surface2"}`} style={{ height: `${Math.max(4, Math.round((d.seconds / maxSec) * 64))}px` }} />
              </div>
            );
          })}
        </div>
        <div className="mt-1 flex justify-between text-[11px] text-muted"><span>28 days ago</span><span>Today</span></div>
      </section>

      {/* Preferences */}
      <section className="card p-5">
        <h2 className="font-bold">Learning preferences</h2>
        <p className="mt-1 text-xs text-muted">Saved to your account. They change daily quest targets, tutor style hints, the interface theme, and the read-aloud voice and speed.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="label" htmlFor="goal">Daily learning goal (minutes)</label>
            <select id="goal" className="input" value={form.dailyGoalMinutes} onChange={(e) => setForm({ ...form, dailyGoalMinutes: Number(e.target.value) })}>
              {[10, 15, 20, 30, 45, 60, 90, 120].map((v) => <option key={v} value={v}>{v} minutes</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="session">Preferred session length</label>
            <select id="session" className="input" value={form.sessionMinutes} onChange={(e) => setForm({ ...form, sessionMinutes: Number(e.target.value) })}>
              {[15, 25, 40, 60, 90].map((v) => <option key={v} value={v}>{v} minutes</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="pace">Lesson pace</label>
            <select id="pace" className="input" value={form.pace} onChange={(e) => setForm({ ...form, pace: e.target.value as PreferencesView["pace"] })}>
              <option value="relaxed">Relaxed — more time per lesson</option>
              <option value="steady">Steady — balanced</option>
              <option value="intense">Intense — faster progression</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="style">Preferred explanation style</label>
            <select id="style" className="input" value={form.explanationStyle} onChange={(e) => setForm({ ...form, explanationStyle: e.target.value as PreferencesView["explanationStyle"] })}>
              <option value="simple">Simple explanation</option>
              <option value="analogy">Real-world analogy</option>
              <option value="step">Step-by-step breakdown</option>
              <option value="technical">Technical explanation</option>
              <option value="examples">Additional examples</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="difficulty">Difficulty progression</label>
            <select id="difficulty" className="input" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value as PreferencesView["difficulty"] })}>
              <option value="gentle">Gentle — more reinforcement</option>
              <option value="adaptive">Adaptive — follow my mastery</option>
              <option value="challenging">Challenging — stretch exercises</option>
            </select>
          </div>
          <div>
            <span className="label">Theme</span>
            <ThemePicker
              value={form.theme}
              onPick={(theme) => {
                setForm((prev) => (prev ? { ...prev, theme } : prev));
                void setTheme(theme);
              }}
            />
          </div>
          <div>
            <label className="label" htmlFor="read-aloud-voice">Read-aloud voice</label>
            <select
              id="read-aloud-voice"
              className="input"
              value={form.readAloudVoice}
              onChange={(e) => setForm({ ...form, readAloudVoice: e.target.value })}
            >
              <option value="">Auto — {autoVoice ? `${autoVoice.name} (${autoVoice.lang})` : "best browser voice"}</option>
              <optgroup label="Google Gemini voice (natural)">
                {GEMINI_VOICES.map((v) => (
                  <option key={v.id} value={geminiVoiceValue(v.id)}>
                    {v.name} — Google Gemini voice (natural)
                  </option>
                ))}
              </optgroup>
              {savedVoiceMissing && <option value={form.readAloudVoice}>Saved voice (not on this device)</option>}
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
            {voiceStatus === "unavailable" ? (
              <p className="mt-1 text-xs text-muted">Browser voices are not available in this browser. Google Gemini voice still works with a saved Google key.</p>
            ) : chosenGeminiVoice ? (
              <p className="mt-1 text-xs text-muted">
                {geminiVoiceDisplayName(form.readAloudVoice)} uses Gemini text to speech (gemini-2.5-flash-preview-tts) with your saved Google AI Studio key. Without a working Google key, the browser voice is used instead.
              </p>
            ) : (
              <p className="mt-1 text-xs text-muted">Voices come from your browser. Auto picks a natural-sounding voice in your language, then a local voice.</p>
            )}
          </div>
          <div>
            <label className="label" htmlFor="read-aloud-rate">Read-aloud speed</label>
            <select
              id="read-aloud-rate"
              className="input"
              value={form.readAloudRate}
              onChange={(e) => setForm({ ...form, readAloudRate: Number(e.target.value) })}
            >
              {SPEECH_RATES.map((r) => (
                <option key={r} value={r}>
                  {r}×{r === 1 ? " (normal)" : ""}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface2/40 p-3">
          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" checked={form.reminders} onChange={(e) => setForm({ ...form, reminders: e.target.checked })} />
            <span>
              <span className="font-medium">Study reminders</span>
              <span className="block text-xs text-muted">Shows due-review and streak reminders in the app. (Email delivery is not configured.)</span>
            </span>
          </label>
          <button type="button" onClick={save} disabled={saving} className="btn-primary">
            <Save size={15} /> {saving ? "Saving…" : "Save preferences"}
          </button>
        </div>
      </section>

      {/* AI provider key */}
      <ApiKeyPanel />

      {/* Account security */}
      <ChangePasswordPanel />

      <section className="card p-5">
        <h2 className="font-bold">Account data</h2>
        <p className="mt-1 text-sm text-muted">Export your progress, publish a portfolio, or delete the account. Streak freezes left: {state.streakFreezes}.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a href="/api/account/export" className="btn-soft text-sm">Export progress</a>
          <button type="button" className="btn-soft text-sm" onClick={async () => {
            const slug = window.prompt("Portfolio address", state.portfolioSlug || state.user.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
            if (!slug) return;
            const r = await post("/api/portfolio", { slug, public: true });
            toast(r.ok ? `Portfolio published at /p/${slug}` : (r.error ?? "Could not publish."), r.ok ? "success" : "error");
          }}>Publish portfolio</button>
          {state.portfolioPublic && state.portfolioSlug && <a className="link text-sm" href={`/p/${state.portfolioSlug}`}>Open public portfolio</a>}
          <button type="button" className="btn-danger text-sm" onClick={async () => {
            const password = window.prompt("Enter your password to delete this account");
            if (!password) return;
            const res = await fetch("/api/account/delete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
            if (res.ok) window.location.href = "/";
            else toast("Could not delete the account.", "error");
          }}>Delete account</button>
        </div>
      </section>

      {/* Achievements */}
      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">Achievements</h2>
          <Pill tone="gold">{unlockedAchievements.length}/{state.achievements.length} unlocked</Pill>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {[...unlockedAchievements, ...lockedAchievements].map((a) => (
            <div key={a.id} className={`flex items-start gap-3 rounded-xl border p-3 ${a.unlocked ? "border-line bg-surface2/60" : "border-line bg-surface2/20 opacity-70"}`}>
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${a.unlocked ? (a.tier === "platinum" ? "bg-accent2/20 text-accent2" : a.tier === "gold" ? "bg-gold/20 text-gold" : a.tier === "silver" ? "bg-accent/15 text-accent" : "bg-surface2 text-muted") : "bg-surface2 text-muted"}`}>
                {a.unlocked ? <AchIcon name={a.icon} size={17} /> : <Lock size={14} />}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-sm font-semibold">{a.title}</span>
                  {a.unlocked && <Check size={13} className="shrink-0 text-success" />}
                </div>
                <div className="text-xs text-muted">{a.description}</div>
                <div className="mt-0.5 text-[10px] uppercase tracking-wide text-muted">{a.tier}{a.unlocked ? ` · ${timeAgo(a.unlockedAt)}` : ""}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* XP log */}
      <section className="card p-5">
        <h2 className="font-bold">Recent XP</h2>
        {state.xpLog.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No XP yet. Read a lesson or solve an exercise to get started.</p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {state.xpLog.map((e, i) => (
              <li key={i} className="flex items-center justify-between gap-2 py-2 text-sm">
                <span className="min-w-0 truncate text-muted">{e.reason}</span>
                <span className="flex shrink-0 items-center gap-3">
                  <span className="text-[11px] text-muted">{timeAgo(e.createdAt)}</span>
                  <span className="font-semibold text-gold">+{e.amount} XP</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
