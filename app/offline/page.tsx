import type { Metadata } from "next";
import Link from "next/link";
import { WifiOff } from "lucide-react";

export const metadata: Metadata = {
  title: "Offline — PyForge",
};

export default function OfflinePage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-bg px-4 py-10 text-fg">
      <div className="card w-full max-w-sm p-6 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-surface2 text-muted">
          <WifiOff size={22} />
        </span>
        <h1 className="mt-4 text-lg font-bold">No connection</h1>
        <p className="mt-2 text-sm text-muted">
          PyForge needs the internet to load your lessons and save your progress. Check your connection, then try again.
        </p>
        <Link href="/dashboard" className="btn-primary mt-5 w-full">
          Try again
        </Link>
      </div>
    </div>
  );
}
