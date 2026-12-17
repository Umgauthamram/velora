"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { Toaster } from "sonner";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange={false}
    >
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          classNames: {
            toast:
              "bg-[var(--bg-menu)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-xl text-sm",
          },
        }}
      />
    </NextThemesProvider>
  );
}
