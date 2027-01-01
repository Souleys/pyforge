"use client";

import { useState } from "react";
import { KeyRound, Loader2, ShieldCheck } from "lucide-react";

export default function ChangePasswordPanel() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const edit = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setError(null);
    setDone(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setError(null);
    setDone(null);
    if (!current) {
      setError("Enter your current password.");
      return;
    }
    if (next.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (next !== confirm) {
      setError("The new passwords do not match.");
      return;
    }
    if (next === current) {
      setError("Choose a new password that is different from your current one.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(String(data.error ?? "Could not change the password. Try again."));
        return;
      }
      setCurrent("");
      setNext("");
      setConfirm("");
      setDone(String(data.message ?? "Password changed."));
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card p-5">
      <h2 className="flex items-center gap-2 font-bold">
        <KeyRound size={16} className="text-accent" /> Change password
      </h2>
      <p className="mt-1 max-w-2xl text-xs text-muted">
        Enter your current password, then choose a new one with at least 8 characters. Changing the password signs out
        your account on other devices. This device stays signed in.
      </p>
      <form className="mt-4 space-y-3" onSubmit={submit} noValidate>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="current-password">
              Current password
            </label>
            <input
              id="current-password"
              type="password"
              className="input"
              value={current}
              onChange={(e) => edit(setCurrent)(e.target.value)}
              autoComplete="current-password"
              disabled={saving}
            />
          </div>
          <div>
            <label className="label" htmlFor="new-password">
              New password
            </label>
            <input
              id="new-password"
              type="password"
              className="input"
              value={next}
              onChange={(e) => edit(setNext)(e.target.value)}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              minLength={8}
              disabled={saving}
            />
          </div>
          <div>
            <label className="label" htmlFor="confirm-password">
              Confirm new password
            </label>
            <input
              id="confirm-password"
              type="password"
              className="input"
              value={confirm}
              onChange={(e) => edit(setConfirm)(e.target.value)}
              autoComplete="new-password"
              disabled={saving}
            />
          </div>
        </div>
        {error && (
          <div className="rounded-lg border border-danger/40 bg-danger/10 p-2.5 text-xs text-danger" role="alert">
            {error}
          </div>
        )}
        {done && (
          <div className="flex items-center gap-2 rounded-lg border border-success/50 bg-success/10 p-2.5 text-xs" role="status">
            <ShieldCheck size={14} className="shrink-0 text-success" aria-hidden /> {done}
          </div>
        )}
        <div className="flex justify-end">
          <button type="submit" disabled={saving || !current || !next || !confirm} className="btn-primary">
            {saving ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <KeyRound size={15} aria-hidden />}
            {saving ? "Changing…" : "Change password"}
          </button>
        </div>
      </form>
    </section>
  );
}
