"use client";

import { ArrowLeft, LogOut, ShieldAlert } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { StatusBadge } from "../ui/StatusBadge.tsx";
import { ThemeToggle } from "../ui/ThemeToggle.tsx";
import { VeloraLogo } from "../ui/VeloraLogo.tsx";

export function SettingsView({
  user,
  budget,
}: {
  user: {
    email: string;
    displayName: string | null;
    role: string;
    theme: "dark" | "light" | "system";
    imageTickets: number;
    videoTickets: number;
  };
  budget: {
    videoEnabled: boolean;
    videoDisabledReason: string | null;
  };
}) {
  const router = useRouter();
  const { setTheme } = useTheme();
  const [displayName, setDisplayName] = useState(user.displayName ?? "");
  const [selectedTheme, setSelectedTheme] = useState(user.theme);
  const [saving, setSaving] = useState(false);
  const [revokingAll, setRevokingAll] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!displayName.trim() || saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: displayName.trim(),
          theme: selectedTheme,
        }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? "Could not save settings.");
        return;
      }
      setTheme(selectedTheme);
      toast.success("Settings saved.");
      router.refresh();
    } catch {
      toast.error("Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogoutEverywhere() {
    if (revokingAll) return;
    setRevokingAll(true);
    try {
      const res = await fetch("/api/auth/logout-all", { method: "POST" });
      if (!res.ok) {
        toast.error("Could not end all sessions. Try again.");
        return;
      }
      toast.success("Signed out from all sessions.");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Could not end all sessions.");
    } finally {
      setRevokingAll(false);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex flex-col">
      <header className="h-[60px] border-b border-[var(--border-subtle)] px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/studio"
            className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs sm:text-sm font-medium inline-flex items-center gap-2 hover:opacity-90"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Studio</span>
          </Link>
          <div className="flex items-center gap-2 font-medium">
            <VeloraLogo size={22} />
            <span>Settings</span>
          </div>
        </div>
        <ThemeToggle />
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-8 space-y-6">
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-medium">Profile &amp; Preferences</h1>
            <StatusBadge tone="neutral" label={user.role} />
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Verified email
              </label>
              <input
                type="email"
                value={user.email}
                disabled
                className="w-full h-11 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] px-3.5 text-sm text-[var(--text-secondary)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="display-name"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Display name
              </label>
              <input
                id="display-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={80}
                required
                className="w-full h-11 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] px-3.5 text-sm focus:outline-none focus:border-[var(--accent-brand)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="theme-pref"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Theme preference
              </label>
              <select
                id="theme-pref"
                value={selectedTheme}
                onChange={(e) =>
                  setSelectedTheme(
                    e.target.value as "dark" | "light" | "system"
                  )
                }
                className="w-full h-11 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] px-3 text-sm focus:outline-none"
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
                <option value="system">System</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={saving || !displayName.trim()}
              className="h-10 px-5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-sm font-medium disabled:opacity-50 cursor-pointer"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-3">
          <h2 className="text-base font-medium">Allowance</h2>
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] p-4">
              <p className="text-xs text-[var(--text-secondary)]">
                Image tickets
              </p>
              <p className="text-xl font-medium mt-1">{user.imageTickets}</p>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] p-4">
              <p className="text-xs text-[var(--text-secondary)]">
                Video tickets
              </p>
              <p className="text-xl font-medium mt-1">
                {budget.videoEnabled ? user.videoTickets : "Disabled"}
              </p>
              {budget.videoDisabledReason ? (
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  {budget.videoDisabledReason}
                </p>
              ) : null}
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldAlert size={18} className="text-amber-500" aria-hidden="true" />
            <h2 className="text-base font-medium">Session security</h2>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            End every active Velora session across all browsers and devices.
          </p>
          <button
            type="button"
            disabled={revokingAll}
            onClick={() => void handleLogoutEverywhere()}
            className="h-10 px-4 rounded-lg border border-red-400/50 text-red-500 text-sm font-medium inline-flex items-center gap-2 hover:bg-red-950/20 cursor-pointer"
          >
            <LogOut size={16} aria-hidden="true" />
            <span>{revokingAll ? "Signing out..." : "Log out everywhere"}</span>
          </button>
        </section>
      </main>
    </div>
  );
}
