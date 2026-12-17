"use client";

import { ArrowLeft, Search, Shield } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { CustomSelect } from "../ui/CustomSelect.tsx";
import { StatusBadge } from "../ui/StatusBadge.tsx";
import { VeloraLogo } from "../ui/VeloraLogo.tsx";

interface OverviewData {
  counts: {
    users: number;
    requests: number;
    activeJobs: number;
    failures: number;
  };
  provider: {
    alias: string;
    hasApiKey: boolean;
    keyFingerprint: string;
    billingStatus: string;
    dailyBudgetUsd: number;
    checkedAt: string;
  };
  recentRequests: Array<{
    id: string;
    ownerEmail: string;
    mediaType: string;
    model: string;
    status: string;
    errorCode: string | null;
    createdAt: string;
    durationMs: number | null;
  }>;
  recentLedger: Array<{
    id: string;
    eventId: string;
    userEmail: string;
    ticketType: string;
    delta: number;
    balanceBefore: number;
    balanceAfter: number;
    reason: string;
    createdAt: string;
  }>;
}

interface AdminUserRow {
  id: string;
  email: string;
  displayName: string | null;
  role: "user" | "admin" | "super_admin";
  status: "active" | "suspended" | "generation_paused";
  imageTickets: number;
  reservedImageTickets: number;
  videoTickets: number;
  reservedVideoTickets: number;
}

export function AdminConsole({
  actorRole,
  overview,
  initialUsers,
}: {
  actorRole: "admin" | "super_admin";
  overview: OverviewData;
  initialUsers: AdminUserRow[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"overview" | "users" | "ledger">("overview");
  const [search, setSearch] = useState("");
  const [userRows, setUserRows] = useState<AdminUserRow[]>(initialUsers);
  const [selectedUser, setSelectedUser] = useState<AdminUserRow | null>(null);
  const [reason, setReason] = useState("");
  const [grantType, setGrantType] = useState<"image" | "video">("image");
  const [grantDelta, setGrantDelta] = useState(2);
  const [busy, setBusy] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch(
        `/api/admin/users?q=${encodeURIComponent(search.trim())}`
      );
      const data = (await res.json()) as {
        ok: boolean;
        users?: AdminUserRow[];
      };
      if (res.ok && data.ok && data.users) {
        setUserRows(data.users);
      }
    } catch {
      toast.error("Search failed.");
    }
  }

  async function handleGrant(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedUser || busy) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "grant_tickets",
          ticketType: grantType,
          delta: grantDelta,
          reason,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        balanceBefore?: number;
        balanceAfter?: number;
        message?: string;
      };
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? "Could not update tickets.");
        return;
      }
      toast.success(
        `Updated ${grantType} tickets: ${data.balanceBefore} → ${data.balanceAfter}`
      );
      setReason("");
      setSelectedUser(null);
      router.refresh();
    } catch {
      toast.error("Could not update tickets.");
    } finally {
      setBusy(false);
    }
  }

  async function handleAccountAction(payload: {
    status?: "active" | "suspended" | "generation_paused";
    role?: "user" | "admin" | "super_admin";
    revokeSessions?: boolean;
  }) {
    if (!selectedUser || busy) return;
    if (!reason.trim()) {
      toast.error("Enter a reason for this action.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_account",
          ...payload,
          reason,
        }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? "Action failed.");
        return;
      }
      toast.success("Account updated.");
      setReason("");
      setSelectedUser(null);
      router.refresh();
    } catch {
      toast.error("Action failed.");
    } finally {
      setBusy(false);
    }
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
          <span>Admin</span>
          <Shield
            size={15}
            className="text-[var(--accent-brand)]"
            aria-hidden="true"
          />
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge tone="neutral" label={actorRole} />
        </div>
      </header>

      <main className="flex-1 w-full px-6 py-8 space-y-6">
        <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3">
          {(
            [
              ["overview", "Overview & Requests"],
              ["users", "Users & Grants"],
              ["ledger", "Audit Ledger"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`h-9 px-4 rounded-lg text-xs sm:text-sm font-medium cursor-pointer ${
                tab === id
                  ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "overview" ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                ["Users", overview.counts.users],
                ["Total requests", overview.counts.requests],
                ["Active jobs", overview.counts.activeJobs],
                ["Failures", overview.counts.failures],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4"
                >
                  <p className="text-xs text-[var(--text-secondary)]">{label}</p>
                  <p className="text-2xl font-medium mt-1">{value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="space-y-1">
                <p className="text-sm font-medium">
                  Provider: {overview.provider.alias}
                </p>
                <p className="text-[var(--text-secondary)]">
                  Key: {overview.provider.keyFingerprint} · Daily budget: $
                  {overview.provider.dailyBudgetUsd.toFixed(2)}
                </p>
              </div>
              <div className="text-right space-y-1">
                <StatusBadge
                  tone={overview.provider.hasApiKey ? "neutral" : "warning"}
                  label={overview.provider.billingStatus}
                />
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Checked {new Date(overview.provider.checkedAt).toLocaleTimeString()}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden">
              <div className="px-4 py-3 border-b border-[var(--border-subtle)] text-sm font-medium">
                Recent Requests (Metadata Only)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[var(--bg-sidebar)] text-[var(--text-secondary)]">
                    <tr>
                      <th className="px-4 py-2.5">User</th>
                      <th className="px-4 py-2.5">Type</th>
                      <th className="px-4 py-2.5">Model</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-4 py-2.5">Error</th>
                      <th className="px-4 py-2.5">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {overview.recentRequests.map((r) => (
                      <tr key={r.id}>
                        <td className="px-4 py-2.5">{r.ownerEmail}</td>
                        <td className="px-4 py-2.5">{r.mediaType}</td>
                        <td className="px-4 py-2.5 font-mono">{r.model}</td>
                        <td className="px-4 py-2.5">{r.status}</td>
                        <td className="px-4 py-2.5">
                          {r.errorCode ?? "—"}
                        </td>
                        <td className="px-4 py-2.5">
                          {r.durationMs !== null
                            ? `${(r.durationMs / 1000).toFixed(1)}s`
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : null}

        {tab === "users" ? (
          <div className="space-y-4">
            <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by email or name..."
                className="flex-1 h-10 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 text-sm"
              />
              <button
                type="submit"
                className="h-10 px-4 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Search size={14} aria-hidden="true" />
                <span>Search</span>
              </button>
            </form>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--bg-sidebar)] text-[var(--text-secondary)]">
                  <tr>
                    <th className="px-4 py-2.5">Email</th>
                    <th className="px-4 py-2.5">Role</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Images</th>
                    <th className="px-4 py-2.5">Videos</th>
                    <th className="px-4 py-2.5">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {userRows.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-2.5">{u.email}</td>
                      <td className="px-4 py-2.5">{u.role}</td>
                      <td className="px-4 py-2.5">{u.status}</td>
                      <td className="px-4 py-2.5">
                        {u.imageTickets} (res: {u.reservedImageTickets})
                      </td>
                      <td className="px-4 py-2.5">
                        {u.videoTickets} (res: {u.reservedVideoTickets})
                      </td>
                      <td className="px-4 py-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedUser(u)}
                          className="text-[var(--accent-brand)] hover:underline cursor-pointer"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {selectedUser ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-medium">
                    Manage {selectedUser.email}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSelectedUser(null)}
                    className="text-xs text-[var(--text-secondary)] cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Required reason for audit log..."
                  className="w-full h-10 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] px-3 text-sm"
                />

                <form
                  onSubmit={handleGrant}
                  className="flex flex-wrap items-center gap-2"
                >
                  <CustomSelect
                    ariaLabel="Ticket type"
                    value={grantType}
                    options={[
                      { value: "image", label: "Image tickets" },
                      { value: "video", label: "Video tickets" },
                    ]}
                    onChange={(val) => setGrantType(val)}
                  />
                  <input
                    type="number"
                    value={grantDelta}
                    onChange={(e) => setGrantDelta(Number(e.target.value))}
                    className="w-24 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] px-2.5 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={busy || !reason.trim()}
                    className="h-9 px-3.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-xs font-medium disabled:opacity-50 cursor-pointer"
                  >
                    Apply ticket grant
                  </button>
                </form>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border-subtle)]">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void handleAccountAction({ status: "active" })
                    }
                    className="h-8 px-3 rounded-lg border border-[var(--border-subtle)] text-xs cursor-pointer"
                  >
                    Restore active
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void handleAccountAction({ status: "generation_paused" })
                    }
                    className="h-8 px-3 rounded-lg border border-[var(--border-subtle)] text-xs cursor-pointer"
                  >
                    Pause generation
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void handleAccountAction({ status: "suspended" })
                    }
                    className="h-8 px-3 rounded-lg border border-red-400/50 text-red-500 text-xs cursor-pointer"
                  >
                    Suspend user
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void handleAccountAction({ revokeSessions: true })
                    }
                    className="h-8 px-3 rounded-lg border border-[var(--border-subtle)] text-xs cursor-pointer"
                  >
                    Revoke sessions
                  </button>
                  {actorRole === "super_admin" ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void handleAccountAction({
                          role:
                            selectedUser.role === "admin" ? "user" : "admin",
                        })
                      }
                      className="h-8 px-3 rounded-lg border border-[var(--accent-brand)]/60 text-[var(--accent-brand)] text-xs cursor-pointer"
                    >
                      {selectedUser.role === "admin"
                        ? "Demote to user"
                        : "Promote to admin"}
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {tab === "ledger" ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-sidebar)] text-[var(--text-secondary)]">
                <tr>
                  <th className="px-4 py-2.5">Event ID</th>
                  <th className="px-4 py-2.5">User</th>
                  <th className="px-4 py-2.5">Type</th>
                  <th className="px-4 py-2.5">Change</th>
                  <th className="px-4 py-2.5">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {overview.recentLedger.map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-4 py-2.5 font-mono">{entry.eventId}</td>
                    <td className="px-4 py-2.5">{entry.userEmail}</td>
                    <td className="px-4 py-2.5">{entry.ticketType}</td>
                    <td className="px-4 py-2.5">
                      {entry.balanceBefore} → {entry.balanceAfter} (
                      {entry.delta > 0 ? `+${entry.delta}` : entry.delta})
                    </td>
                    <td className="px-4 py-2.5">{entry.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </main>
    </div>
  );
}
