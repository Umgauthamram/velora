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

type SettingsSection = "profile" | "appearance" | "allowance" | "security";

const SETTINGS_CATEGORIES: Array<{
  id: SettingsSection;
  title: string;
  description: string;
  baseBg: string;
  accentBg: string;
}> = [
  {
    id: "profile",
    title: "Profile",
    description: "Manage your display name, verified email, and workspace role.",
    baseBg: "#115E6E",
    accentBg: "#00B0AB",
  },
  {
    id: "appearance",
    title: "Appearance",
    description: "Switch between Dark, Light, and System workspace themes.",
    baseBg: "#0B4F4C",
    accentBg: "#148781",
  },
  {
    id: "allowance",
    title: "Allowance",
    description: "Check remaining image and video tickets and budget status.",
    baseBg: "#1D4E68",
    accentBg: "#2E7599",
  },
  {
    id: "security",
    title: "Session & Security",
    description: "Sign out of this device or revoke all active sessions.",
    baseBg: "#7F1D1D",
    accentBg: "#B91C1C",
  },
];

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
  const [activeSection, setActiveSection] = useState<SettingsSection | null>(
    null
  );
  const [displayName, setDisplayName] = useState(user.displayName ?? "");
  const [editingProfile, setEditingProfile] = useState(false);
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
      setEditingProfile(false);
      toast.success("Settings saved.");
      router.refresh();
    } catch {
      toast.error("Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  async function handleThemePick(next: "dark" | "light" | "system") {
    setSelectedTheme(next);
    setTheme(next);
    try {
      await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: next }),
      });
      toast.success(`Theme set to ${next}.`);
    } catch {
      toast.error("Could not persist theme preference.");
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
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
        <div className="flex items-center gap-3 font-medium">
          <Link
            href="/studio"
            aria-label="Back to Studio"
            title="Back to Studio"
            className="inline-flex items-center hover:opacity-85 transition-opacity"
          >
            <VeloraLogo size={24} />
          </Link>
          <span>Settings</span>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut size={14} aria-hidden="true" />
            <span>Log out</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full px-6 py-8 space-y-6">
        {!activeSection ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SETTINGS_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveSection(cat.id)}
                className="group relative h-52 rounded-2xl overflow-hidden text-left p-6 flex flex-col items-center justify-center text-center transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
                style={{ backgroundColor: cat.baseBg }}
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-85"
                  style={{
                    backgroundColor: cat.accentBg,
                    clipPath: "polygon(0 72%, 100% 18%, 100% 100%, 0 100%)",
                  }}
                />
                <div className="relative z-10 space-y-2 max-w-[220px]">
                  <h2 className="text-2xl font-medium tracking-tight text-white">
                    {cat.title}
                  </h2>
                  <p className="text-xs text-white/90 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            <button
              type="button"
              onClick={() => setActiveSection(null)}
              className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-medium inline-flex items-center gap-2 hover:opacity-90 cursor-pointer"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>All settings</span>
            </button>

            {activeSection === "profile" ? (
              <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4 max-w-2xl">
                <div className="flex items-center justify-between gap-3">
                  <h1 className="text-lg font-medium">Profile</h1>
                  <div className="flex items-center gap-2">
                    <StatusBadge tone="neutral" label={user.role} />
                    {!editingProfile ? (
                      <button
                        type="button"
                        onClick={() => setEditingProfile(true)}
                        className="h-9 px-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] text-xs font-medium hover:border-[var(--accent-brand)] cursor-pointer"
                      >
                        Edit
                      </button>
                    ) : null}
                  </div>
                </div>

                <form onSubmit={handleSave} className="space-y-4">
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
                      disabled={!editingProfile}
                      maxLength={80}
                      required
                      className="w-full h-11 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] px-3.5 text-sm disabled:opacity-75 focus:outline-none focus:border-[var(--accent-brand)]"
                    />
                  </div>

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

                  {editingProfile ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        disabled={saving || !displayName.trim()}
                        className="h-10 px-5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-sm font-medium disabled:opacity-50 cursor-pointer"
                      >
                        {saving ? "Saving..." : "Save"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDisplayName(user.displayName ?? "");
                          setEditingProfile(false);
                        }}
                        className="h-10 px-4 rounded-lg border border-[var(--border-subtle)] text-sm font-medium cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : null}
                </form>
              </section>
            ) : null}

            {activeSection === "appearance" ? (
              <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4 max-w-3xl">
                <h1 className="text-lg font-medium">Appearance</h1>
                <div className="grid sm:grid-cols-3 gap-4">
                  {(
                    [
                      ["dark", "Dark", "Deep charcoal studio surfaces"],
                      ["light", "Light", "Warm alabaster & Ming accents"],
                      ["system", "System", "Match your device setting"],
                    ] as const
                  ).map(([value, label, desc]) => {
                    const active = selectedTheme === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => void handleThemePick(value)}
                        className={`rounded-xl border p-4 text-left space-y-1.5 cursor-pointer transition-colors ${
                          active
                            ? "border-[var(--accent-brand)] bg-[var(--bg-sidebar)]"
                            : "border-[var(--border-subtle)] hover:border-[var(--accent-brand)]/50"
                        }`}
                      >
                        <p className="text-sm font-medium">{label}</p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>
            ) : null}

            {activeSection === "allowance" ? (
              <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4 max-w-3xl">
                <h1 className="text-lg font-medium">Generation Allowance</h1>
                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] p-5">
                    <p className="text-xs text-[var(--text-secondary)]">
                      Image tickets
                    </p>
                    <p className="text-2xl font-medium mt-1">
                      {user.imageTickets}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] p-5">
                    <p className="text-xs text-[var(--text-secondary)]">
                      Video tickets
                    </p>
                    <p className="text-2xl font-medium mt-1">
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
            ) : null}

            {activeSection === "security" ? (
              <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4 max-w-2xl">
                <div className="flex items-center gap-2">
                  <ShieldAlert
                    size={18}
                    className="text-amber-500"
                    aria-hidden="true"
                  />
                  <h1 className="text-lg font-medium">Session &amp; Security</h1>
                </div>
                <p className="text-sm text-[var(--text-secondary)]">
                  End every active Velora session across all browsers and
                  devices.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={revokingAll}
                    onClick={() => void handleLogoutEverywhere()}
                    className="h-10 px-4 rounded-lg border border-red-400/50 text-red-500 text-sm font-medium inline-flex items-center gap-2 hover:bg-red-950/20 cursor-pointer"
                  >
                    <LogOut size={16} aria-hidden="true" />
                    <span>
                      {revokingAll ? "Signing out..." : "Log out everywhere"}
                    </span>
                  </button>
                </div>
              </section>
            ) : null}
          </div>
        )}
      </main>
    </div>
  );
}
