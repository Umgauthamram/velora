import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { StudioWorkspace } from "../../components/studio/StudioWorkspace.tsx";
import { requireActiveSession } from "../../lib/auth/session.ts";
import { loadOwnedConversationThread } from "../../lib/conversations/history.ts";
import { listOwnedConversations } from "../../lib/db/ownership.ts";
import { getBudgetStatus } from "../../lib/generations/tickets.ts";

async function StudioGate({
  chatId,
  skillId,
}: {
  chatId?: string;
  skillId?: string;
}) {
  const session = await requireActiveSession();

  if (!session.ok) {
    if (session.reason === "SERVICE_UNAVAILABLE") {
      return (
        <main className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4 text-center">
            <h1 className="text-lg font-medium">
              Session service temporarily unavailable
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              {session.message}
            </p>
            <div className="flex justify-center gap-3">
              <Link
                href="/studio"
                className="h-10 px-4 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-sm font-medium inline-flex items-center"
              >
                Retry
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

    if (session.reason === "SUSPENDED") {
      return (
        <main className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4 text-center">
            <h1 className="text-lg font-medium">Workspace access restricted</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              {session.message}
            </p>
            <Link
              href="/"
              className="h-10 px-4 rounded-lg border border-[var(--border-subtle)] text-sm font-medium inline-flex items-center"
            >
              Back home
            </Link>
          </div>
        </main>
      );
    }

    redirect("/login?callbackUrl=/studio");
  }

  const recent = await listOwnedConversations(session.user.id, 15);
  const budget = getBudgetStatus();
  const initialConversation = chatId
    ? await loadOwnedConversationThread(session.user.id, chatId)
    : null;

  return (
    <StudioWorkspace
      user={{
        id: session.user.id,
        email: session.user.email,
        displayName: session.user.displayName,
        role: session.user.role,
        imageTickets: Math.max(
          0,
          session.user.imageTickets - session.user.reservedImageTickets
        ),
        videoTickets: Math.max(
          0,
          session.user.videoTickets - session.user.reservedVideoTickets
        ),
      }}
      budget={{
        videoEnabled: budget.videoEnabled,
        videoDisabledReason: budget.videoDisabledReason,
      }}
      initialConversation={initialConversation}
      initialSkillId={skillId}
      recentConversations={recent.map((c) => ({
        id: c.id,
        title: c.title,
        updatedAt: c.updatedAt.toISOString(),
      }))}
    />
  );
}

async function StudioParamsLoader({
  searchParams,
}: {
  searchParams: Promise<{ chat?: string; skill?: string }>;
}) {
  const params = await searchParams;
  return <StudioGate chatId={params.chat} skillId={params.skill} />;
}

export default function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ chat?: string; skill?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-secondary)] flex items-center justify-center text-sm">
          Loading Studio...
        </div>
      }
    >
      <StudioParamsLoader searchParams={searchParams} />
    </Suspense>
  );
}
