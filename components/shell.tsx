"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, Map, RefreshCw, Target, FolderKanban, Briefcase, TerminalSquare, User, Flame, Zap,
  LogOut, Menu, X, Code2, Bot,
} from "lucide-react";
import { useApp } from "./app-context";
import ThemePicker from "./theme-picker";
import { InstallAppButton } from "./pwa";
import { PageLoader, ProgressBar, fmtMinutes } from "./ui";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/learn", label: "Learn", icon: Map },
  { href: "/review", label: "Review", icon: RefreshCw },
  { href: "/quests", label: "Quests", icon: Target },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/career", label: "Career", icon: Briefcase },
  { href: "/lab", label: "Code Lab", icon: TerminalSquare },
  { href: "/profile", label: "Profile", icon: User },
];

// Phones get a fixed tab bar with the most-used pages. Everything stays in the menu.
const TAB_HREFS = ["/dashboard", "/learn", "/review", "/quests", "/profile"];
const TABS = NAV.filter((item) => TAB_HREFS.includes(item.href));

function TutorHeaderButton() {
  const { tutor } = useApp();
  return (
    <button type="button" className="btn-soft rounded-lg px-2 py-1.5 text-xs" onClick={() => tutor.setOpen(true)} aria-label="Open the tutor">
      <Bot size={15} /> Tutor
    </button>
  );
}

export default function Shell({ children }: { children: React.ReactNode }) {
  const { state, loading, error, refresh, logout } = useApp();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Sync the server preference into the page on first load.
  useEffect(() => {
    if (state?.prefs.theme && document.documentElement.dataset.theme !== state.prefs.theme) {
      document.documentElement.dataset.theme = state.prefs.theme;
    }
  }, [state?.prefs.theme]);

  if (loading && !state) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-bg">
        <div className="card p-8"><PageLoader label="Loading your progress…" /></div>
      </div>
    );
  }

  if (error && !state) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-bg p-6">
        <div className="card max-w-md p-6 text-center">
          <h1 className="text-lg font-semibold">We could not load your progress</h1>
          <p className="mt-2 text-sm text-muted">{error}</p>
          <button type="button" onClick={() => refresh()} className="btn-primary mt-4">Try again</button>
        </div>
      </div>
    );
  }

  if (!state) return null;

  const dueCount = state.dueReviews.length;
  const rewardReady = state.quests.some((q) => q.complete && !q.claimed && q.kind !== "side");
  const xpIntoRank = state.xp - state.rank.minXp;
  const xpForRank = state.rank.nextXp ? state.rank.nextXp - state.rank.minXp : 1;
  const rankPct = state.rank.nextXp ? Math.min(100, Math.round((xpIntoRank / xpForRank) * 100)) : 100;
  const activeTitle = state.lessons[state.nextLesson?.id ?? ""]?.status;

  const sidebar = (
    <div className="flex h-full flex-col gap-4 p-4">
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto">
        <Link href="/dashboard" className="flex items-center gap-2.5 px-1" onClick={() => setMenuOpen(false)}>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/15 text-accent">
            <Code2 size={18} />
          </span>
          <span>
            <span className="block text-[15px] font-semibold leading-tight">PyForge</span>
            <span className="block text-[11px] text-muted">Python · beginner to career</span>
          </span>
        </Link>

        <div className="px-1">
          <div className="flex items-center justify-between text-xs text-muted">
            <span className="font-medium text-fg">{state.rank.name}</span>
            <span>Rank {state.rank.index}/10</span>
          </div>
          <ProgressBar value={rankPct} className="mt-2 h-1.5" tone="gold" />
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted">
            <span className="flex items-center gap-1"><Zap size={12} className="text-gold" /> {state.xp.toLocaleString()} XP</span>
            <span>{state.rank.nextXp ? `${(state.rank.nextXp - state.xp).toLocaleString()} to next` : "Top rank"}</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted">
            <span className="flex items-center gap-1"><Flame size={12} className={state.streak > 0 ? "text-accent2" : ""} /> {state.streak}-day streak</span>
            <span>{fmtMinutes(state.minutesToday)} today</span>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-0.5" aria-label="Main navigation">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active ? "bg-accent/12 text-accent" : "text-muted hover:bg-surface2 hover:text-fg"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={16} />
                <span>{item.label}</span>
                {item.href === "/review" && dueCount > 0 && (
                  <span className="ml-auto rounded-md bg-accent px-1.5 py-0.5 text-[10px] font-bold text-[var(--btn-fg)]">{dueCount}</span>
                )}
                {item.href === "/quests" && rewardReady && (
                  <span className="ml-auto h-2 w-2 rounded-full bg-gold" aria-label="Quest reward ready" />
                )}
              </Link>
            );
          })}
          {activeTitle === "in_progress" && state.nextLesson && (
            <Link href={`/learn/${state.nextLesson.id}`} className="btn-primary mt-3 min-w-0 justify-center text-sm" onClick={() => setMenuOpen(false)}>
              <span className="truncate">Continue: {state.nextLesson.title}</span>
            </Link>
          )}
        </nav>
      </div>

      <div className="shrink-0 space-y-2 border-t border-line/80 pt-3">
        <InstallAppButton />
        <ThemePicker openUp />
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <div className="truncate text-sm font-medium">{state.user.name}</div>
            <div className="truncate text-[11px] text-muted">{state.user.email}</div>
          </div>
          <button type="button" onClick={logout} className="btn-ghost shrink-0 rounded-lg p-2" aria-label="Sign out" title="Sign out">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-bg text-fg">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[15.5rem] border-r border-line/80 bg-surface lg:block">{sidebar}</aside>

      {/* Mobile top bar */}
      <header
        className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-line/80 bg-surface/95 px-4 pb-2.5 backdrop-blur lg:hidden"
        style={{ paddingTop: "calc(0.625rem + env(safe-area-inset-top))" }}
      >
        <Link href="/dashboard" className="flex items-center gap-2 font-bold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/15 text-accent"><Code2 size={18} /></span>
          PyForge
        </Link>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-xs text-muted"><Zap size={13} className="text-gold" /> {state.xp.toLocaleString()}</span>
          <TutorHeaderButton />
          <button type="button" className="btn-ghost rounded-lg p-2" onClick={() => setMenuOpen(true)} aria-label="Open navigation menu">
            <Menu size={20} />
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMenuOpen(false)} aria-hidden />
          <div
            className="absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r border-line bg-surface shadow-2xl"
            style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}
          >
            <button type="button" onClick={() => setMenuOpen(false)} className="btn-ghost absolute right-3 top-3 z-10 rounded-lg p-2" aria-label="Close navigation menu">
              <X size={18} />
            </button>
            {sidebar}
          </div>
        </div>
      )}

      <main
        className="px-4 pt-5 sm:px-6 sm:pt-6 lg:ml-[15.5rem] lg:px-10 lg:pb-16 lg:pt-8"
        style={{ paddingBottom: "calc(7rem + env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto w-full max-w-[70rem]">{children}</div>
      </main>

      {/* Mobile bottom tabs */}
      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line/80 bg-surface/95 backdrop-blur lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="grid grid-cols-5">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 py-2 text-[11px] font-medium transition-colors ${
                  active ? "text-accent" : "text-muted hover:text-fg"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={20} />
                <span>{item.href === "/dashboard" ? "Home" : item.label}</span>
                {item.href === "/review" && dueCount > 0 && (
                  <span className="absolute right-[22%] top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-[var(--btn-fg)]">
                    {dueCount}
                  </span>
                )}
                {item.href === "/quests" && rewardReady && (
                  <span className="absolute right-[26%] top-2 h-2 w-2 rounded-full bg-gold" aria-label="Quest reward ready" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
