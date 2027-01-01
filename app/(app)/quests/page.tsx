"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Gift, Swords, Lock, Bug, Briefcase, ChevronDown, ChevronUp } from "lucide-react";
import { useApp } from "@/components/app-context";
import { PageLoader, ProgressBar, Pill, RichText } from "@/components/ui";
import SideChallenge from "@/components/side-challenge";
import { type SubmitOutcome, type SubmitPayload } from "@/components/exercise-panel";

function timeLeft(ms: number): string {
  if (!ms) return "";
  const diff = ms - Date.now();
  if (diff <= 0) return "expired";
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (h >= 24) return `${Math.floor(h / 24)}d ${h % 24}h left`;
  return h > 0 ? `${h}h ${m}m left` : `${m}m left`;
}

export default function QuestsPage() {
  const { state, post, toast } = useApp();
  const [expandedSide, setExpandedSide] = useState<string | null>(null);
  const [sideOutcome, setSideOutcome] = useState<Record<string, string>>({});
  const [claiming, setClaiming] = useState<string | null>(null);

  if (!state) return <PageLoader />;

  const daily = state.quests.filter((q) => q.kind === "daily");
  const weekly = state.quests.filter((q) => q.kind === "weekly");
  const sideQuests = state.quests.filter((q) => q.kind === "side");
  const claim = async (questId: string, title: string) => {
    setClaiming(questId);
    const r = await post("/api/quests/claim", { questId });
    setClaiming(null);
    const res = r.data?.result as { message?: string; xp?: number } | undefined;
    if (r.ok) toast(res?.message ?? `Quest complete: +${res?.xp ?? 0} XP`, "xp");
    else toast(r.error ?? `Could not claim: ${title}`, "error");
  };

  const questCard = (q: (typeof state.quests)[number]) => (
    <div key={q.id} className={`rounded-xl border p-4 ${q.claimed ? "border-success/30 bg-success/5" : q.complete ? "border-gold/50 bg-gold/5" : "border-line bg-surface2/50"}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">{q.title}</span>
            {q.claimed && <Pill tone="success"><Check size={11} /> Claimed</Pill>}
            {!q.claimed && q.complete && <Pill tone="gold">Ready to claim</Pill>}
          </div>
          <p className="mt-1 text-xs text-muted">{q.description}</p>
        </div>
        <Pill tone="gold">+{q.xp} XP</Pill>
      </div>
      <ProgressBar value={(q.progress / q.target) * 100} className="mt-3" tone={q.claimed ? "success" : q.complete ? "gold" : "accent"} />
      <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted">
        <span>{q.progress}/{q.target}{q.expiresAt ? ` · ${timeLeft(q.expiresAt)}` : ""}</span>
        {q.complete && !q.claimed && (
          <button type="button" onClick={() => claim(q.id, q.title)} disabled={claiming === q.id} className="btn-gold px-2.5 py-1 text-xs">
            <Gift size={13} /> {claiming === q.id ? "Claiming…" : `Claim +${q.xp} XP`}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Quests &amp; challenges</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Daily quests keep the habit alive, weekly challenges push you further, side quests add realistic debugging practice, and bosses test several concepts at once.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Daily quests</h2>
            <Pill tone="muted">Resets at midnight</Pill>
          </div>
          <div className="mt-3 space-y-3">{daily.map(questCard)}</div>
        </section>
        <section className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Weekly challenges</h2>
            <Pill tone="muted">Resets on Monday</Pill>
          </div>
          <div className="mt-3 space-y-3">{weekly.map(questCard)}</div>
        </section>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Boss assessments</h2>
        <p className="max-w-3xl text-sm text-muted">
          Each boss combines the concepts of a whole level: a timed mixed quiz plus a coding challenge that needs the level&apos;s ideas together. Pass at {state.catalog.bosses[0]?.passPercent ?? 70}% or more and solve the challenge to defeat it. Retries are unlimited.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {state.catalog.bosses.map((boss) => {
            const passed = state.levels.find((l) => l.id === boss.level)?.bossPassed;
            const remaining = state.catalog.lessons.filter((lesson) => lesson.level === boss.level && !state.lessons[lesson.id]?.completed);
            const locked = remaining.length > 0 || boss.requires.some((r) => !state.lessons[r]?.completed);
            return (
              <div key={boss.id} className={`card-2 p-4 ${passed ? "border-gold/40" : ""}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gold/15 text-xs font-bold text-gold">{boss.level}</span>
                      <span className="font-semibold">{boss.title}</span>
                      {passed && <Pill tone="gold">Defeated</Pill>}
                      {locked && <Pill tone="muted"><Lock size={11} /> Locked</Pill>}
                    </div>
                    <p className="mt-1.5 text-xs text-muted">{boss.description}</p>
                  </div>
                  <Swords size={18} className="shrink-0 text-gold" />
                </div>
                <div className="mt-2 text-[11px] text-muted">{boss.timeLimitMinutes} min · {boss.quizCount} questions + 1 coding challenge · +{boss.xp} XP</div>
                {locked ? (
                  <div className="mt-2 text-[11px] text-muted">
                    Finish all Level {boss.level} lessons first ({remaining.length} remaining).
                  </div>
                ) : (
                  <Link href={`/bosses/${boss.id}`} className={`${passed ? "btn-soft" : "btn-gold"} mt-3 w-full text-sm`}>
                    {passed ? "Rematch" : "Challenge the boss"}
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Side quests — debugging &amp; real-world scenarios</h2>
        <p className="max-w-3xl text-sm text-muted">Optional challenges with real bugs and practical scenarios. Solve one, then claim its XP on this page.</p>
        <div className="grid gap-3 md:grid-cols-2">
          {sideQuests.map((q) => {
            const sideId = String(q.meta.sideId ?? "");
            const side = state.catalog.sides.find((s) => s.id === sideId);
            if (!side) return null;
            const open = expandedSide === sideId;
            const solved = state.sideQuests.find((s) => s.id === sideId)?.solved;
            return (
              <div key={q.id} className={`card-2 p-4 ${solved ? "border-success/40" : ""}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {side.kind === "debug" ? <Bug size={16} className="text-danger" /> : <Briefcase size={16} className="text-accent2" />}
                    <span className="font-semibold">{side.title}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Pill tone={side.kind === "debug" ? "danger" : "accent"}>{side.kind}</Pill>
                    <Pill tone="gold">+{side.xp} XP</Pill>
                  </div>
                </div>
                <p className="mt-1 text-xs text-muted">{side.tagline}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                  <span>Difficulty {"★".repeat(side.difficulty)}</span>
                  <span>·</span>
                  <Link href={`/learn/${side.relatedLesson}`} className="link">Related: {state.catalog.lessons.find((l) => l.id === side.relatedLesson)?.title ?? side.relatedLesson}</Link>
                  {solved && <Pill tone="success"><Check size={11} /> Solved</Pill>}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {!solved ? (
                    <button type="button" onClick={() => setExpandedSide(open ? null : sideId)} className="btn-primary text-sm">
                      {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />} {open ? "Hide challenge" : "Open challenge"}
                    </button>
                  ) : null}
                  {q.complete && !q.claimed && (
                    <button type="button" onClick={() => claim(q.id, side.title)} disabled={claiming === q.id} className="btn-gold text-sm">
                      <Gift size={14} /> {claiming === q.id ? "Claiming…" : `Claim +${q.xp} XP`}
                    </button>
                  )}
                  {q.claimed && <Pill tone="success">XP claimed</Pill>}
                </div>
                {sideOutcome[sideId] && <RichText text={sideOutcome[sideId]} className="mt-2 text-xs text-muted" />}
                {open && !solved && (
                  <div className="mt-4 border-t border-line pt-4">
                    <SideChallenge
                      sideId={sideId}
                      title={side.title}
                      relatedLesson={side.relatedLesson}
                      submit={async (payload: SubmitPayload): Promise<SubmitOutcome> => {
                        const r = await post(`/api/side/${sideId}`, payload);
                        const res = r.data?.result as SubmitOutcome | undefined;
                        if (!r.ok) return { message: r.error };
                        if (res?.message) setSideOutcome((prev) => ({ ...prev, [sideId]: res.message ?? "" }));
                        return res ?? {};
                      }}
                      onPassed={() => {
                        toast("Side quest solved! Claim its XP above.", "success");
                        setExpandedSide(null);
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
