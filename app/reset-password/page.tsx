"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function ResetForm() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 text-fg">
      <div className="w-full max-w-[24rem] rounded-xl border border-line/80 bg-surface p-6">
        <h1 className="text-xl font-semibold tracking-tight">Choose a new password</h1>
        <form
          className="mt-4 space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await fetch("/api/auth/reset-password", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ token, password }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
              setError(String(data.error ?? "Could not reset the password."));
              return;
            }
            window.location.href = "/dashboard";
          }}
        >
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} placeholder="At least 8 characters" required />
          <button className="btn-primary w-full">Save new password</button>
        </form>
        {error && <p className="mt-3 text-sm text-danger">{error}</p>}
        <Link href="/login" className="link mt-4 inline-block text-sm">Back to sign in</Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  );
}
