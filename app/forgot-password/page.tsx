"use client";

import Link from "next/link";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 text-fg">
      <div className="w-full max-w-[24rem] rounded-xl border border-line/80 bg-surface p-6">
        <h1 className="text-xl font-semibold tracking-tight">Forgot password</h1>
        <p className="mt-1 text-sm text-muted">Enter your account email. If it matches an account, we send a reset link.</p>
        <form
          className="mt-4 space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            const res = await fetch("/api/auth/forgot-password", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email }),
            });
            const data = await res.json().catch(() => ({}));
            setBusy(false);
            setMessage(String(data.message ?? data.error ?? "Request sent."));
          }}
        >
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
          <button className="btn-primary w-full" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</button>
        </form>
        {message && <p className="mt-3 text-sm text-muted">{message}</p>}
        <Link href="/login" className="link mt-4 inline-block text-sm">Back to sign in</Link>
      </div>
    </div>
  );
}
