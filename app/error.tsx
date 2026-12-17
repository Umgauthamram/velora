"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { VeloraLogo } from "../components/ui/VeloraLogo.tsx";

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [traceRef] = useState(
    () => error.digest ?? `VEL-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
  );

  useEffect(() => {
    // Log only non-sensitive digest/reference
    console.error("Velora boundary error:", traceRef);
  }, [traceRef]);

  return (
    <main className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 text-center space-y-5">
        <div className="flex justify-center">
          <VeloraLogo size={36} />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-mono text-[var(--text-secondary)]">
            500 · SYSTEM_001 · Ref: {traceRef}
          </p>
          <h1 className="text-xl font-medium">Something went wrong</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Your workspace data is safe. You can retry safely or return to
            Studio.
          </p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="h-10 px-4 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-sm font-medium cursor-pointer"
          >
            Retry
          </button>
          <Link
            href="/studio"
            className="h-10 px-4 rounded-lg border border-[var(--border-subtle)] text-sm font-medium inline-flex items-center"
          >
            Back to Studio
          </Link>
        </div>
      </div>
    </main>
  );
}
