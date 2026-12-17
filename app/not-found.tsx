import Link from "next/link";
import { VeloraLogo } from "../components/ui/VeloraLogo.tsx";

export default function NotFoundPage() {
  return (
    <main className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 text-center space-y-5">
        <div className="flex justify-center">
          <VeloraLogo size={36} />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-mono text-[var(--text-secondary)]">
            404 · MEDIA_003
          </p>
          <h1 className="text-xl font-medium">This item is unavailable</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            The page or workspace item you requested could not be found.
          </p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/studio"
            className="h-10 px-4 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-sm font-medium inline-flex items-center"
          >
            Back to Studio
          </Link>
          <Link
            href="/"
            className="h-10 px-4 rounded-lg border border-[var(--border-subtle)] text-sm font-medium inline-flex items-center"
          >
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
