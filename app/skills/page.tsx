import { ArrowLeft, ArrowRight, Wand2 } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SkillsSkeleton } from "../../components/ui/PageSkeletons.tsx";
import { StatusBadge } from "../../components/ui/StatusBadge.tsx";
import { VeloraLogo } from "../../components/ui/VeloraLogo.tsx";
import { requireActiveSession } from "../../lib/auth/session.ts";
import { SKILL_PRESETS } from "../../lib/skills/presets.ts";

async function SkillsGate() {
  const session = await requireActiveSession();
  if (!session.ok) {
    redirect("/login?callbackUrl=/skills");
  }

  return (
    <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex flex-col">
      <header className="h-[60px] border-b border-[var(--border-subtle)] px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 font-medium">
          <Link
            href="/studio"
            aria-label="Back to Studio"
            title="Back to Studio"
            className="h-8 w-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-brand)] transition-colors"
          >
            <ArrowLeft size={16} aria-hidden="true" />
          </Link>
          <Link
            href="/studio"
            aria-label="Velora Studio"
            className="inline-flex items-center hover:opacity-85 transition-opacity"
          >
            <VeloraLogo size={24} />
          </Link>
          <span>Skills</span>
        </div>
      </header>

      <main className="flex-1 w-full px-6 py-8 space-y-6">
        <div className="space-y-1">
          <h1 className="text-xl font-medium">Creative skill presets</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Pick a preset to pre-fill your Studio draft without spending
            tickets.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {SKILL_PRESETS.map((skill) => (
            <article
              key={skill.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="h-8 w-8 rounded-lg bg-[var(--bg-sidebar)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--accent-brand)]">
                    <Wand2 size={16} aria-hidden="true" />
                  </div>
                  <StatusBadge
                    tone="neutral"
                    label={skill.mediaType === "video" ? "Video" : "Image"}
                  />
                </div>
                <h2 className="text-base font-medium">{skill.name}</h2>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {skill.summary}
                </p>
              </div>

              <Link
                href={`/studio?skill=${encodeURIComponent(skill.id)}`}
                className="h-9 px-3 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:opacity-90"
              >
                <span>Use in Studio</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}

export default function SkillsPage() {
  return (
    <Suspense fallback={<SkillsSkeleton />}>
      <SkillsGate />
    </Suspense>
  );
}
