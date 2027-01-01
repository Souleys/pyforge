"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function Verify() {
  const token = useSearchParams().get("token") ?? "";
  const [message, setMessage] = useState("Confirming your email…");
  useEffect(() => {
    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        setMessage(res.ok ? "Email confirmed. You can keep learning." : String(data.error ?? "Could not confirm this email."));
      })
      .catch(() => setMessage("Could not confirm this email."));
  }, [token]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 text-fg">
      <div className="w-full max-w-[24rem] rounded-xl border border-line/80 bg-surface p-6">
        <h1 className="text-xl font-semibold tracking-tight">Email verification</h1>
        <p className="mt-2 text-sm text-muted">{message}</p>
        <Link href="/dashboard" className="link mt-4 inline-block text-sm">Go to the dashboard</Link>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <Verify />
    </Suspense>
  );
}
