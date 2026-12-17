import { ArrowRight, Layers, Sparkles, Video } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { auth } from "../auth.ts";
import { StatusBadge } from "../components/ui/StatusBadge.tsx";
import { ThemeToggle } from "../components/ui/ThemeToggle.tsx";
import { VeloraLogo } from "../components/ui/VeloraLogo.tsx";

async function HeaderActions() {
  const session = await auth();
  const isSignedIn = Boolean(session?.user);

  if (isSignedIn) {
    return (
      <div className="flex items-center gap-3">
        <ThemeToggle />
        <Link
          href="/studio"
          className="h-10 px-4 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-sm font-medium inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
        >
          <span>Open studio</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <ThemeToggle />
      <Link
        href="/login"
        className="h-10 px-3.5 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center transition-colors"
      >
        Sign in
      </Link>
      <Link
        href="/signup"
        className="h-10 px-4 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-sm font-medium inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
      >
        <span>Start creating</span>
        <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </div>
  );
}

async function HeroCta() {
  const session = await auth();
  const isSignedIn = Boolean(session?.user);

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Link
        href={isSignedIn ? "/studio" : "/signup"}
        className="h-10 px-5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-sm font-medium inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
      >
        <span>{isSignedIn ? "Open studio" : "Start creating"}</span>
        <ArrowRight size={16} aria-hidden="true" />
      </Link>
      {!isSignedIn ? (
        <Link
          href="/login"
          className="h-10 px-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] text-sm font-medium inline-flex items-center hover:opacity-90 transition-opacity"
        >
          Sign in
        </Link>
      ) : null}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex flex-col">
      <header className="h-15 border-b border-[var(--border-subtle)] px-6">
        <div className="max-w-6xl mx-auto h-full flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[var(--text-primary)] font-medium tracking-tight"
          >
            <VeloraLogo size={24} />
            <span>Velora</span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm text-[var(--text-secondary)]"
          >
            <a
              href="#features"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              How it works
            </a>
          </nav>

          <Suspense
            fallback={
              <div className="flex items-center gap-3">
                <ThemeToggle />
                <Link
                  href="/login"
                  className="h-10 px-4 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-sm font-medium inline-flex items-center"
                >
                  Start creating
                </Link>
              </div>
            }
          >
            <HeaderActions />
          </Suspense>
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-5xl mx-auto px-6 pt-14 pb-10 text-center space-y-6">
          <h1 className="text-4xl sm:text-5xl font-medium tracking-tight text-[var(--text-primary)]">
            Imagine in motion.
          </h1>
          <p className="max-w-2xl mx-auto text-base text-[var(--text-secondary)] leading-relaxed">
            Create images and videos, refine every detail, and keep your ideas
            together in one creative workspace.
          </p>

          <Suspense
            fallback={
              <div className="flex justify-center">
                <Link
                  href="/signup"
                  className="h-10 px-5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-sm font-medium inline-flex items-center gap-2"
                >
                  <span>Start creating</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            }
          >
            <HeroCta />
          </Suspense>
        </section>

        <section
          aria-label="Velora Studio preview"
          className="max-w-6xl mx-auto px-6 pb-16"
        >
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[#F0EEE9] dark:bg-[#0E1112] p-4 sm:p-8">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden">
              <div className="h-12 border-b border-[var(--border-subtle)] px-4 flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <div className="flex items-center gap-2">
                  <VeloraLogo size={18} />
                  <span className="font-medium text-[var(--text-primary)]">
                    Perfume Bottle Study
                  </span>
                </div>
                <StatusBadge tone="success" label="Completed" />
              </div>

              <div className="grid md:grid-cols-2 gap-4 p-4 sm:p-6 bg-[var(--bg-workspace)]">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                    <span>Original · Soft morning light</span>
                    <span>v1</span>
                  </div>
                  <div className="aspect-[4/3] rounded-lg border border-[var(--border-subtle)] bg-[#15191A] flex flex-col items-center justify-center p-6 text-center space-y-2">
                    <div className="w-16 h-24 rounded-lg border border-[#293031] bg-[#0E1112] flex items-center justify-center">
                      <span className="text-[11px] tracking-widest uppercase text-[#A3ADAE]">
                        Noir
                      </span>
                    </div>
                    <p className="text-xs text-[#A3ADAE]">
                      Matte black bottle on pale stone
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-[#00B0AB]/50 bg-[var(--bg-card)] p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                    <span>Refined · Warmer golden light</span>
                    <span className="text-[var(--accent-brand)] font-medium">
                      Selected
                    </span>
                  </div>
                  <div className="aspect-[4/3] rounded-lg border border-[var(--border-subtle)] bg-[#1C2122] flex flex-col items-center justify-center p-6 text-center space-y-2">
                    <div className="w-16 h-24 rounded-lg border border-[#00B0AB]/40 bg-[#15191A] flex items-center justify-center">
                      <span className="text-[11px] tracking-widest uppercase text-[#F4F6F6]">
                        Noir
                      </span>
                    </div>
                    <p className="text-xs text-[#F4F6F6]">
                      Warmer amber rim light, preserved label
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-[var(--border-subtle)] px-4 sm:px-6 py-3 bg-[var(--bg-card)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                <span>
                  Prompt: &ldquo;Create one photo of a matte black perfume
                  bottle on pale stone in soft morning light.&rdquo;
                </span>
                <span>Saved to Private Project</span>
              </div>
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="max-w-6xl mx-auto px-6 pb-16 space-y-8"
        >
          <div id="features" className="grid md:grid-cols-3 gap-6">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-3">
              <div className="h-9 w-9 rounded-lg bg-[var(--bg-sidebar)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--accent-brand)]">
                <Sparkles size={18} aria-hidden="true" />
              </div>
              <h2 className="text-base font-medium text-[var(--text-primary)]">
                1. Create
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Describe a shot in Studio, track live progress, and recover your
                in-flight job even if you refresh the page.
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-3">
              <div className="h-9 w-9 rounded-lg bg-[var(--bg-sidebar)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--accent-brand)]">
                <Layers size={18} aria-hidden="true" />
              </div>
              <h2 className="text-base font-medium text-[var(--text-primary)]">
                2. Refine
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Select any result, request targeted edits like warmer lighting,
                compare versions side by side, and save to a private project.
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-3">
              <div className="h-9 w-9 rounded-lg bg-[var(--bg-sidebar)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--accent-brand)]">
                <Video size={18} aria-hidden="true" />
              </div>
              <h2 className="text-base font-medium text-[var(--text-primary)]">
                3. Animate
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Turn an approved still into motion when video allowance is
                funded, or keep every image ready for private download.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-subtle)] px-6 py-6">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--text-secondary)]">
          <div className="flex items-center gap-2">
            <VeloraLogo size={16} />
            <span>Velora Creative Workspace</span>
          </div>
          <div className="flex items-center gap-5">
            <Link
              href="/privacy"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Privacy
            </Link>
            <a
              href="mailto:amarchain32@gmail.com"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
