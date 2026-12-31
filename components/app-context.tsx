"use client";

import { createContext, useContext } from "react";
import type { StateView } from "@/lib/types";
import type { ThemeId } from "@/lib/themes";

export type TutorContext = {
  lessonId?: string | null;
  exerciseKind?: "guided" | "independent" | "easier" | null;
  sideId?: string | null;
  bossId?: string | null;
  code?: string;
  lastOutput?: string;
  hintsUsed?: number;
  title?: string;
};

export type ApiResult = {
  ok: boolean;
  status: number;
  data: Record<string, unknown>;
  error?: string;
};

export type TutorState = {
  context: TutorContext;
  setContext: (ctx: TutorContext) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  configured: boolean | null;
  setConfigured: (v: boolean) => void;
};

export type AppContextValue = {
  state: StateView | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  post: (url: string, body?: unknown) => Promise<ApiResult>;
  toast: (message: string, kind?: "info" | "success" | "error" | "xp") => void;
  logout: () => Promise<void>;
  setTheme: (theme: ThemeId) => Promise<void>;
  tutor: TutorState;
};

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}
