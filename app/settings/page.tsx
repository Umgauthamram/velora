import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SettingsView } from "../../components/settings/SettingsView.tsx";
import { requireActiveSession } from "../../lib/auth/session.ts";
import { getBudgetStatus } from "../../lib/generations/tickets.ts";

async function SettingsGate() {
  const session = await requireActiveSession();
  if (!session.ok) {
    redirect("/login?callbackUrl=/settings");
  }

  const budget = getBudgetStatus();

  return (
    <SettingsView
      user={{
        email: session.user.email,
        displayName: session.user.displayName,
        role: session.user.role,
        theme: session.user.theme,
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
    />
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-secondary)] flex items-center justify-center text-sm">
          Loading settings...
        </div>
      }
    >
      <SettingsGate />
    </Suspense>
  );
}
