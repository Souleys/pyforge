"use client";

import Link from "next/link";
import { useState } from "react";
import { Code2, Loader2 } from "lucide-react";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      const res = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "login" ? { email, password } : { name, email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(String(data.error ?? "Something went wrong. Please try again."));
        setBusy(false);
        return;
      }
      window.location.href = "/dashboard";
    } catch {
      setError("Network error. Check your connection and try again.");
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-10 text-fg">
      <div className="w-full max-w-[24rem]">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/15 text-accent"><Code2 size={20} /></span>
          <span className="text-lg font-semibold">PyForge</span>
        </Link>
        <div className="rounded-xl border border-line/80 bg-surface p-6">
          <h1 className="text-xl font-semibold tracking-tight">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            {mode === "login" ? "Sign in to continue your path from zero to career-ready." : "Start at Level 1, Lesson 1. Your progress is saved to your account on every device."}
          </p>
          <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
            {mode === "register" && (
              <div>
                <label className="label" htmlFor="name">Name</label>
                <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Your name" required minLength={2} />
              </div>
            )}
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" required />
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                placeholder={mode === "register" ? "At least 8 characters" : "Your password"}
                required
                minLength={mode === "register" ? 8 : 1}
              />
            </div>
            {error && (
              <div className="rounded-xl border border-danger/40 bg-danger/10 p-3 text-sm text-fg" role="alert">{error}</div>
            )}
            {mode === "login" && (
              <p className="text-right text-sm"><Link href="/forgot-password" className="link">Forgot password?</Link></p>
            )}
            <button type="submit" className="btn-primary w-full py-2.5" disabled={busy}>
              {busy && <Loader2 size={16} className="animate-spin" />}
              {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account and start learning"}
            </button>
          </form>
          <p className="mt-4 text-center text-sm text-muted">
            {mode === "login" ? (
              <>New to PyForge? <Link href="/register" className="link">Create an account</Link></>
            ) : (
              <>Already have an account? <Link href="/login" className="link">Sign in</Link></>
            )}
          </p>
        </div>
        <p className="mt-4 text-center text-xs text-muted">Passwords are hashed with scrypt. Sessions use an httpOnly cookie valid for 30 days.</p>
      </div>
    </div>
  );
}
