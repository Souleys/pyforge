"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AppContext, type ApiResult, type AppContextValue, type TutorContext } from "./app-context";
import TutorDock from "./tutor-dock";
import { stopSpeaking } from "./read-aloud";
import { ACHIEVEMENT_MAP } from "@/lib/gamification";
import { isThemeId, themeMeta, type ThemeId } from "@/lib/themes";
import type { StateView } from "@/lib/types";

type ToastItem = { id: number; message: string; kind: "info" | "success" | "error" | "xp" };

/** Apply a theme to the page and remember it for the next page load. */
function applyTheme(theme: unknown): void {
  if (!isThemeId(theme)) return;
  document.documentElement.dataset.theme = theme;
  // Match the Android status bar and browser toolbar to the page background.
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", themeMeta(theme).preview.bg);
  try {
    localStorage.setItem("pyforge-theme", theme);
  } catch {
    // ignore storage failures
  }
}

export default function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StateView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastSeq = useRef(1);

  const [tutorContext, setTutorContextState] = useState<TutorContext>({});
  const [tutorOpen, setTutorOpen] = useState(false);
  const [tutorConfigured, setTutorConfigured] = useState<boolean | null>(null);

  const toast = useCallback((message: string, kind: ToastItem["kind"] = "info") => {
    const id = toastSeq.current++;
    setToasts((prev) => [...prev.slice(-3), { id, message, kind }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), kind === "error" ? 6500 : 4200);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load your progress.");
      setState(data as StateView);
      applyTheme((data as StateView).prefs?.theme);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your progress.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Read-aloud speech must not carry on to the next screen.
  const pathname = usePathname();
  useEffect(() => {
    stopSpeaking();
  }, [pathname]);

  const post = useCallback(
    async (url: string, body?: unknown): Promise<ApiResult> => {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body ?? {}),
        });
        if (res.status === 401) {
          window.location.href = "/login";
          return { ok: false, status: 401, data: {}, error: "You must be signed in." };
        }
        let data: Record<string, unknown> = {};
        try {
          data = await res.json();
        } catch {
          data = {};
        }
        if (data.state && typeof data.state === "object") {
          setState(data.state as StateView);
          // Keep the saved theme in sync with the server preference.
          applyTheme((data.state as StateView).prefs?.theme);
        }
        const achievements = (data.result as { newAchievements?: string[] } | undefined)?.newAchievements ?? (data.newAchievements as string[] | undefined);
        if (Array.isArray(achievements)) {
          for (const id of achievements) {
            const title = ACHIEVEMENT_MAP[id]?.title ?? id;
            toast(`Achievement unlocked: ${title}`, "xp");
          }
        }
        if (!res.ok) return { ok: false, status: res.status, data, error: String(data.error ?? "Something went wrong. Please try again.") };
        return { ok: true, status: res.status, data };
      } catch {
        return { ok: false, status: 0, data: {}, error: "Network error. Check your connection and try again." };
      }
    },
    [toast]
  );

  const setTheme = useCallback(
    async (theme: ThemeId) => {
      if (!isThemeId(theme)) return;
      const previous: ThemeId = state?.prefs.theme ?? "dark";
      // Apply at once so the page does not wait for the network, and update the
      // local copy so every control that reads state.prefs.theme stays correct.
      applyTheme(theme);
      setState((prev) => (prev ? { ...prev, prefs: { ...prev.prefs, theme } } : prev));
      const res = await post("/api/preferences", { theme });
      if (!res.ok) {
        applyTheme(previous);
        setState((prev) => (prev ? { ...prev, prefs: { ...prev.prefs, theme: previous } } : prev));
        toast(res.error ?? "Could not save the theme. Please try again.", "error");
      }
    },
    [post, state?.prefs.theme, toast]
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    window.location.href = "/";
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      loading,
      error,
      refresh,
      post,
      toast,
      logout,
      setTheme,
      tutor: {
        context: tutorContext,
        setContext: setTutorContextState,
        open: tutorOpen,
        setOpen: setTutorOpen,
        configured: tutorConfigured,
        setConfigured: setTutorConfigured,
      },
    }),
    [state, loading, error, refresh, post, toast, logout, setTheme, tutorContext, tutorOpen, tutorConfigured]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      <TutorDock />
      <div
        className="pointer-events-none fixed left-3 right-3 z-[70] flex flex-col gap-2 sm:right-auto sm:max-w-sm lg:bottom-4 lg:left-4"
        style={{ bottom: "calc(5.75rem + env(safe-area-inset-bottom))" }}
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-xl border px-4 py-3 text-sm shadow-lg ${
              t.kind === "xp"
                ? "border-gold/50 bg-surface text-fg"
                : t.kind === "error"
                  ? "border-danger/50 bg-surface text-fg"
                  : t.kind === "success"
                    ? "border-success/50 bg-surface text-fg"
                    : "border-line bg-surface text-fg"
            }`}
          >
            {t.kind === "xp" && <span className="mr-1.5">★</span>}
            {t.message}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}
