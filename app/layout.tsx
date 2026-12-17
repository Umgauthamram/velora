import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import { ThemeProvider } from "../components/providers/ThemeProvider.tsx";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://veloradotai.vercel.app"),
  title: {
    default: "Velora — Imagine in motion",
    template: "%s | Velora",
  },
  description:
    "Create images and videos, refine every detail, and keep your ideas together in one creative workspace.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--bg-workspace)] text-[var(--text-primary)]">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
