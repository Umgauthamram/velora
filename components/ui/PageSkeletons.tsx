import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { VeloraLogo } from "./VeloraLogo.tsx";

function HeaderSkeleton({ title }: { title: string }) {
  return (
    <header className="h-[60px] border-b border-[var(--border-subtle)] px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 font-medium">
        <Link
          href="/studio"
          aria-label="Back to Studio"
          className="h-8 w-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] inline-flex items-center justify-center text-[var(--text-secondary)]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
        </Link>
        <Link href="/studio" aria-label="Velora Studio">
          <VeloraLogo size={24} />
        </Link>
        <span>{title}</span>
      </div>
      <div className="h-9 w-24 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] animate-pulse" />
    </header>
  );
}

export function StudioSkeleton() {
  return (
    <div className="h-dvh flex bg-[var(--bg-workspace)] text-[var(--text-primary)] overflow-hidden">
      <aside className="hidden md:flex w-[240px] shrink-0 flex-col bg-[var(--bg-sidebar)] border-r border-[var(--border-subtle)]">
        <div className="h-[60px] px-3.5 flex items-center gap-2.5 border-b border-[var(--border-subtle)]">
          <VeloraLogo size={24} />
          <span className="font-medium">Velora</span>
        </div>
        <div className="p-3 space-y-2.5">
          <div className="h-10 rounded-lg bg-[var(--bg-card)] animate-pulse" />
          <div className="h-9 rounded-lg bg-[var(--bg-card)]/60 animate-pulse" />
          <div className="h-9 rounded-lg bg-[var(--bg-card)]/60 animate-pulse" />
          <div className="h-9 rounded-lg bg-[var(--bg-card)]/60 animate-pulse" />
          <div className="h-9 rounded-lg bg-[var(--bg-card)]/60 animate-pulse" />
        </div>
      </aside>
      <div className="flex-1 flex flex-col">
        <header className="h-[60px] border-b border-[var(--border-subtle)] px-6 flex items-center justify-between">
          <div className="h-5 w-36 rounded bg-[var(--bg-card)] animate-pulse" />
          <div className="h-8 w-40 rounded-lg bg-[var(--bg-card)] animate-pulse" />
        </header>
        <main className="flex-1 flex flex-col items-center justify-center px-6 gap-6">
          <div className="h-8 w-64 rounded-lg bg-[var(--bg-card)] animate-pulse" />
          <div className="w-full max-w-[800px] h-32 rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)] animate-pulse" />
          <div className="w-full max-w-[800px] grid sm:grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-20 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] animate-pulse"
              />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

export function ProjectsSkeleton() {
  return (
    <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex flex-col">
      <HeaderSkeleton title="Projects" />
      <main className="flex-1 w-full px-6 py-8 space-y-8">
        <div className="h-10 max-w-md rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] animate-pulse" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-56 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] animate-pulse"
            />
          ))}
        </div>
      </main>
    </div>
  );
}

export function SkillsSkeleton() {
  return (
    <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex flex-col">
      <HeaderSkeleton title="Skills" />
      <main className="flex-1 w-full px-6 py-8 space-y-6">
        <div className="space-y-2">
          <div className="h-6 w-48 rounded bg-[var(--bg-card)] animate-pulse" />
          <div className="h-4 w-80 rounded bg-[var(--bg-card)] animate-pulse" />
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-44 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] animate-pulse"
            />
          ))}
        </div>
      </main>
    </div>
  );
}

export function SettingsSkeleton() {
  return (
    <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex flex-col">
      <HeaderSkeleton title="Settings" />
      <main className="flex-1 w-full px-6 py-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-52 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] animate-pulse"
            />
          ))}
        </div>
      </main>
    </div>
  );
}

export function AdminSkeleton() {
  return (
    <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex flex-col">
      <HeaderSkeleton title="Admin" />
      <main className="flex-1 w-full px-6 py-8 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] animate-pulse"
            />
          ))}
        </div>
        <div className="h-64 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] animate-pulse" />
      </main>
    </div>
  );
}
