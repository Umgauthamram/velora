import Link from "next/link";
import { ThemeToggle } from "../../components/ui/ThemeToggle.tsx";
import { VeloraLogo } from "../../components/ui/VeloraLogo.tsx";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex flex-col">
      <header className="h-15 border-b border-[var(--border-subtle)] px-6 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[var(--text-primary)] font-medium tracking-tight"
        >
          <VeloraLogo size={24} />
          <span>Velora</span>
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-12 space-y-6">
        <h1 className="text-2xl font-medium tracking-tight">
          Privacy &amp; Workspace Data
        </h1>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4 text-sm text-[var(--text-secondary)] leading-relaxed">
          <p>
            Velora stores your account identity, conversations, prompts, and
            generated assets privately under your verified user account.
          </p>
          <p>
            Generated files are stored in private object storage and served only
            through short-lived authorized links after verifying your active
            session and ownership.
          </p>
          <p>
            For account questions, access requests, or deletion inquiries,
            contact{" "}
            <a
              href="mailto:amarchain32@gmail.com"
              className="text-[var(--accent-brand)] hover:underline"
            >
              amarchain32@gmail.com
            </a>
            .
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex h-10 px-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-sm font-medium items-center hover:opacity-90"
        >
          Back to home
        </Link>
      </main>
    </div>
  );
}
