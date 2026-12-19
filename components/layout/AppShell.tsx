"use client";

import {
  ArrowLeft,
  FolderKanban,
  LayoutTemplate,
  Menu,
  PanelLeftClose,
  Settings,
  Shield,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { VeloraLogo } from "../ui/VeloraLogo.tsx";

export function AppShell({
  title,
  userRole,
  headerActions,
  children,
}: {
  title: string;
  userRole: "user" | "admin" | "super_admin";
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isAdmin = userRole === "admin" || userRole === "super_admin";

  const navItems = [
    { href: "/studio", label: "Studio", Icon: Sparkles, active: pathname === "/studio" },
    {
      href: "/campaign",
      label: "Campaign",
      Icon: LayoutTemplate,
      active: pathname.startsWith("/campaign"),
    },
    {
      href: "/projects",
      label: "Projects",
      Icon: FolderKanban,
      active: pathname.startsWith("/projects"),
    },
    {
      href: "/skills",
      label: "Skills",
      Icon: Wand2,
      active: pathname.startsWith("/skills"),
    },
    {
      href: "/settings",
      label: "Settings",
      Icon: Settings,
      active: pathname.startsWith("/settings"),
    },
  ];

  const sidebarContent = (
    <div
      className={`flex flex-col h-full bg-[#E5E7EB]/95 dark:bg-[#1B1F22]/95 shadow-xl backdrop-blur-md transition-all duration-300 ease-out ${
        sidebarCollapsed ? "rounded-none" : "rounded-2xl"
      }`}
    >
      <div
        className={`h-[60px] px-3.5 flex items-center ${
          sidebarCollapsed ? "justify-center" : "justify-between"
        }`}
      >
        {sidebarCollapsed ? (
          <button
            type="button"
            aria-label="Expand sidebar"
            title="Expand sidebar"
            onClick={() => setSidebarCollapsed(false)}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-[var(--bg-card)] transition-colors cursor-pointer"
          >
            <VeloraLogo size={24} />
          </button>
        ) : (
          <>
            <Link
              href="/"
              className="flex items-center gap-2.5 text-[var(--text-primary)] font-medium tracking-tight overflow-hidden"
            >
              <VeloraLogo size={24} />
              <span>Velora</span>
            </Link>

            <button
              type="button"
              aria-label="Collapse sidebar"
              onClick={() => setSidebarCollapsed(true)}
              className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors cursor-pointer"
            >
              <PanelLeftClose size={18} aria-hidden="true" />
            </button>
          </>
        )}

        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuOpen(false)}
          className="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Workspace navigation" className="px-2.5 pt-1 space-y-1">
        {navItems.map(({ href, label, Icon, active }) => (
          <Link
            key={href}
            href={href}
            onClick={() => setMobileMenuOpen(false)}
            className={`h-10 px-3.5 rounded-full text-sm flex items-center gap-2.5 transition-colors ${
              active
                ? "bg-zinc-300/80 dark:bg-[#2A3033] text-[var(--text-primary)] font-medium"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-zinc-300/40 dark:hover:bg-white/5"
            }`}
          >
            <Icon size={18} aria-hidden="true" />
            {!sidebarCollapsed ? <span>{label}</span> : null}
          </Link>
        ))}

        {isAdmin ? (
          <Link
            href="/admin"
            onClick={() => setMobileMenuOpen(false)}
            className={`h-10 px-3.5 rounded-full text-sm font-medium flex items-center gap-2.5 transition-colors ${
              pathname.startsWith("/admin")
                ? "bg-zinc-300/80 dark:bg-[#2A3033] text-[var(--accent-brand)]"
                : "text-[var(--accent-brand)] hover:bg-zinc-300/40 dark:hover:bg-white/5"
            }`}
          >
            <Shield size={18} aria-hidden="true" />
            {!sidebarCollapsed ? <span>Admin</span> : null}
          </Link>
        ) : null}
      </nav>
    </div>
  );

  return (
    <div className="relative h-dvh flex bg-[var(--bg-workspace)] text-[var(--text-primary)] overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70 dark:opacity-45"
        style={{
          background:
            "radial-gradient(circle at 85% 80%, rgba(56, 189, 248, 0.22), transparent 52%), radial-gradient(circle at 18% 15%, rgba(0, 176, 171, 0.16), transparent 48%)",
        }}
      />

      <aside
        className={`relative z-10 hidden md:block shrink-0 transition-all duration-300 ease-out ${
          sidebarCollapsed ? "w-16 p-0" : "w-[252px] p-3 pr-0"
        }`}
      >
        {sidebarContent}
      </aside>

      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="w-[240px] h-full p-2">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Close menu backdrop"
            onClick={() => setMobileMenuOpen(false)}
            className="flex-1 bg-black/50"
          />
        </div>
      ) : null}

      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        <header className="h-[60px] shrink-0 px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 font-medium">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden h-8 w-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] inline-flex items-center justify-center text-[var(--text-primary)]"
            >
              <Menu size={16} aria-hidden="true" />
            </button>
            <Link
              href="/studio"
              aria-label="Back to Studio"
              title="Back to Studio"
              className="h-8 w-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-brand)] transition-colors"
            >
              <ArrowLeft size={16} aria-hidden="true" />
            </Link>
            <span>{title}</span>
          </div>

          {headerActions ? (
            <div className="flex items-center gap-3">{headerActions}</div>
          ) : null}
        </header>

        <main className="flex-1 overflow-y-auto w-full px-6 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
