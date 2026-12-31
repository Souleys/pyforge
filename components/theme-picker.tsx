"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, Palette } from "lucide-react";
import { THEMES, themeMeta, type ThemeId } from "@/lib/themes";
import { useApp } from "./app-context";

/**
 * Theme picker: a button that shows the current theme name and opens the list.
 * The list opens in normal page flow (not as a floating popover), so it is
 * never clipped inside the scrollable sidebar or on small screens. Set
 * openUp when the button sits at the bottom of a fixed-height panel.
 */
export default function ThemePicker({ value, onPick, openUp = false }: { value?: ThemeId; onPick?: (theme: ThemeId) => void; openUp?: boolean }) {
  const { state, setTheme } = useApp();
  const current: ThemeId = value ?? state?.prefs.theme ?? "dark";
  const meta = themeMeta(current);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (id: ThemeId) => {
    setOpen(false);
    if (onPick) onPick(id);
    else if (id !== current) void setTheme(id);
  };

  const list = open ? (
    <ul
      id={listId}
      role="listbox"
      aria-label="Choose a theme"
      className={`${openUp ? "mb-2" : "mt-2"} max-h-72 space-y-1 overflow-y-auto rounded-xl border border-line bg-surface p-1.5 shadow-lg`}
    >
      {THEMES.map((t) => {
        const selected = t.id === current;
        return (
          <li key={t.id} role="presentation">
            <button
              type="button"
              role="option"
              aria-selected={selected}
              onClick={() => choose(t.id)}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition ${
                selected ? "bg-accent/15 text-fg" : "text-muted hover:bg-surface2 hover:text-fg"
              }`}
            >
              <span className="flex h-5 w-9 shrink-0 overflow-hidden rounded-md border border-line" aria-hidden>
                <span className="h-full w-1/2" style={{ background: t.preview.bg }} />
                <span className="h-full w-1/4" style={{ background: t.preview.surface }} />
                <span className="h-full w-1/4" style={{ background: t.preview.accent }} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium leading-tight">{t.label}</span>
                <span className="block truncate text-[11px] text-muted">{t.description}</span>
              </span>
              {selected && <Check size={15} className="shrink-0 text-accent" />}
            </button>
          </li>
        );
      })}
    </ul>
  ) : null;

  return (
    <div ref={wrapRef} className="relative">
      {openUp && list}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="btn-ghost w-full justify-between text-sm"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`Theme: ${meta.label}. Change theme`}
        title="Change theme"
      >
        <span className="flex min-w-0 items-center gap-2">
          <Palette size={15} className="shrink-0 text-accent" />
          <span className="truncate">{meta.label}</span>
        </span>
        <ChevronDown size={14} className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {!openUp && list}
    </div>
  );
}
