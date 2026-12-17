"use client";

import { Laptop, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

const OPTIONS = [
  { value: "dark", label: "Dark theme", Icon: Moon },
  { value: "light", label: "Light theme", Icon: Sun },
  { value: "system", label: "System theme", Icon: Laptop },
] as const;

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const active = mounted ? (theme ?? "dark") : "dark";

  return (
    <div
      role="group"
      aria-label="Theme preference"
      className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-0.5"
    >
      {OPTIONS.map(({ value, label, Icon }) => {
        const isSelected = active === value;
        return (
          <button
            key={value}
            type="button"
            aria-label={label}
            aria-pressed={isSelected}
            onClick={() => setTheme(value)}
            className={`h-8 w-8 inline-flex items-center justify-center rounded-md transition-colors duration-150 cursor-pointer ${
              isSelected
                ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
