"use client";

import { ArrowLeft, LogOut, Moon, ShieldAlert, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "../layout/AppShell.tsx";
import { StatusBadge } from "../ui/StatusBadge.tsx";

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
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);

  async function handleDeleteAccount() {
    if (deleteConfirm !== "DELETE" || deletingAccount) return;
    setDeletingAccount(true);
    try {
      const res = await fetch("/api/settings", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: deleteConfirm }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) {
        toast.error(data.message ?? "Could not delete account.");
        return;
      }
      toast.success("Account deleted.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not delete account.");
    } finally {
      setDeletingAccount(false);
    }
  }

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

  async function handleThemePick(
    next: "dark" | "light",
    e: React.MouseEvent<HTMLButtonElement>
  ) {
    const x = e.clientX || window.innerWidth / 2;
    const y = e.clientY || window.innerHeight / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const apply = () => {
      setSelectedTheme(next);
      setTheme(next);
    };

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const docWithTransition = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };

    if (!reducedMotion && docWithTransition.startViewTransition) {
      const transition = docWithTransition.startViewTransition(apply);
      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 550,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {});
    } else {
      apply();
    }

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

  const normalizedRole =
    user.role === "super_admin" || user.role === "admin" ? user.role : "user";

  return (
    <AppShell
      title="Settings"
      userRole={normalizedRole}
      headerActions={
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <LogOut size={14} aria-hidden="true" />
          <span>Log out</span>
        </button>
      }
    >
      <div className="space-y-6">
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
              <section className="space-y-6 w-full">
                <div className="space-y-1">
                  <h1 className="text-xl font-medium">Appearance</h1>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Settings &gt; Appearance
                  </p>
                </div>

                <div className="flex flex-col lg:flex-row gap-5 items-stretch">
                  {(
                    [
                      {
                        value: "light" as const,
                        label: "Light theme",
                        desc: "Warm alabaster and Ming surfaces for daytime clarity.",
                        Icon: Sun,
                        iconColor: "text-amber-500",
                        previewBg: "#FAFAF9",
                        previewHeader: "#F0EEE9",
                        previewCard: "#FFFFFF",
                        previewAccent: "#115E6E",
                        previewBorder: "#E2E5E5",
                        footerLabel: "Light default",
                      },
                      {
                        value: "dark" as const,
                        label: "Dark theme",
                        desc: "Deep obsidian and Tiffany Blue surfaces for low-light focus.",
                        Icon: Moon,
                        iconColor: "text-indigo-400",
                        previewBg: "#090B0C",
                        previewHeader: "#0E1112",
                        previewCard: "#15191A",
                        previewAccent: "#00B0AB",
                        previewBorder: "#293031",
                        footerLabel: "Dark default",
                      },
                    ] as const
                  ).map((item) => {
                    const active = selectedTheme === item.value;
                    const Icon = item.Icon;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={(e) => void handleThemePick(item.value, e)}
                        className={`rounded-2xl border p-5 text-left flex flex-col justify-between gap-4 transition-all duration-500 ease-out cursor-pointer ${
                          active
                            ? "lg:flex-[1.55] border-[var(--accent-brand)] bg-[var(--bg-card)] shadow-sm"
                            : "lg:flex-1 border-[var(--border-subtle)] bg-[var(--bg-card)]/70 hover:border-[var(--accent-brand)]/50"
                        }`}
                      >
                        <div className="space-y-3 w-full">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
                              <Icon
                                size={16}
                                className={item.iconColor}
                                aria-hidden="true"
                              />
                              <span>{item.label}</span>
                            </span>
                            {active ? (
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[var(--bg-sidebar)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                                Active
                              </span>
                            ) : null}
                          </div>

                          <p className="text-xs text-[var(--text-secondary)]">
                            {item.desc}
                          </p>
                        </div>

                        <div
                          className="w-full rounded-xl border overflow-hidden transition-all duration-500"
                          style={{
                            backgroundColor: item.previewBg,
                            borderColor: item.previewBorder,
                          }}
                        >
                          <div
                            className="h-7 px-3 flex items-center gap-1.5 border-b"
                            style={{
                              backgroundColor: item.previewHeader,
                              borderColor: item.previewBorder,
                            }}
                          >
                            <span
                              className="h-1.5 w-8 rounded-full opacity-40"
                              style={{ backgroundColor: item.previewAccent }}
                            />
                            <span
                              className="h-1.5 w-6 rounded-full opacity-25"
                              style={{ backgroundColor: item.previewAccent }}
                            />
                          </div>
                          <div className="p-3 space-y-2">
                            <div
                              className="h-14 rounded-lg border p-2.5 flex items-center justify-between"
                              style={{
                                backgroundColor: item.previewCard,
                                borderColor: item.previewBorder,
                              }}
                            >
                              <span
                                className="h-2 w-16 rounded-full"
                                style={{ backgroundColor: item.previewAccent }}
                              />
                              <span
                                className="h-4 w-4 rounded"
                                style={{ backgroundColor: item.previewAccent }}
                              />
                            </div>
                          </div>
                          <div
                            className="px-3 py-2 text-[11px] font-medium border-t"
                            style={{
                              backgroundColor: item.previewHeader,
                              borderColor: item.previewBorder,
                              color:
                                item.value === "light" ? "#171C1C" : "#F4F6F6",
                            }}
                          >
                            {item.footerLabel}
                          </div>
                        </div>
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

                <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
                  <div>
                    <h2 className="text-sm font-medium text-red-500">
                      Delete account
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Permanently remove your Velora account, conversations, and
                      saved project links. Type DELETE to confirm.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      type="text"
                      value={deleteConfirm}
                      onChange={(e) => setDeleteConfirm(e.target.value)}
                      placeholder="Type DELETE"
                      aria-label="Type DELETE to confirm account deletion"
                      className="h-10 w-44 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] px-3 text-sm"
                    />
                    <button
                      type="button"
                      disabled={deleteConfirm !== "DELETE" || deletingAccount}
                      onClick={() => void handleDeleteAccount()}
                      className="h-10 px-4 rounded-lg bg-red-600 text-white text-sm font-medium disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {deletingAccount ? "Deleting..." : "Delete account"}
                    </button>
                  </div>
                </div>
              </section>
            ) : null}
          </div>
        )}
      </div>
    </AppShell>
  );
}
