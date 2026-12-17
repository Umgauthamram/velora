import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminConsole } from "../../components/admin/AdminConsole.tsx";
import { getAdminOverview, listAdminUsers } from "../../lib/admin/actions.ts";
import { requireAdminSession } from "../../lib/admin/guards.ts";

async function AdminGate() {
  const guard = await requireAdminSession();

  if (!guard.ok) {
    if (guard.status === 401) {
      redirect("/login?callbackUrl=/admin");
    }

    return (
      <main className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4 text-center">
          <h1 className="text-lg font-medium">Access denied</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {guard.message}
          </p>
          <Link
            href="/studio"
            className="h-10 px-4 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-sm font-medium inline-flex items-center"
          >
            Back to Studio
          </Link>
        </div>
      </main>
    );
  }

  const [overview, users] = await Promise.all([
    getAdminOverview(),
    listAdminUsers(""),
  ]);

  return (
    <AdminConsole
      actorRole={guard.user.role === "super_admin" ? "super_admin" : "admin"}
      overview={overview}
      initialUsers={users}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-secondary)] flex items-center justify-center text-sm">
          Loading admin console...
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
