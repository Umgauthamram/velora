"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { VeloraLogo } from "../ui/VeloraLogo.tsx";

const NAV_LINKS = [
  { href: "#studio-demo", label: "Studio" },
  { href: "#features", label: "Features" },
  { href: "#skills", label: "Skills" },
  { href: "#gallery", label: "Gallery" },
  { href: "#faq", label: "FAQ" },
] as const;

export function LandingNavbar({ isSignedIn }: { isSignedIn: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 h-20 transition-colors duration-200 ${
          scrolled
            ? "bg-[#012624]/95 border-b border-[#003734] backdrop-blur-sm"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-[1440px] mx-auto h-full px-5 sm:px-10 lg:px-16 flex items-center justify-between gap-6">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-[#FFFFFF] font-medium tracking-tight"
          >
            <VeloraLogo size={24} />
            <span className="text-base">Velora</span>
          </a>

          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-8 text-xs uppercase tracking-[0.12em] text-[#BBC7C6]"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#FFFFFF] transition-colors duration-150"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-4">
            {isSignedIn ? (
              <Link
                href="/studio"
                className="h-10 px-4 rounded-[6px] bg-gradient-to-r from-[#CBFFFC] via-[#EDFFFE] to-[#F0EEE9] text-[#011D1C] text-xs font-medium uppercase tracking-[0.08em] inline-flex items-center gap-1.5 hover:opacity-95 transition-opacity"
              >
                <span>Open studio</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-xs uppercase tracking-[0.1em] text-[#BBC7C6] hover:text-[#FFFFFF] transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="h-10 px-4 rounded-[6px] bg-gradient-to-r from-[#CBFFFC] via-[#EDFFFE] to-[#F0EEE9] text-[#011D1C] text-xs font-medium uppercase tracking-[0.08em] inline-flex items-center gap-1.5 hover:opacity-95 transition-opacity"
                >
                  <span>Start creating</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </>
            )}
          </div>

          <div className="flex lg:hidden items-center gap-3">
            <Link
              href={isSignedIn ? "/studio" : "/signup"}
              className="h-9 px-3 rounded-[6px] bg-[#CBFFFC] text-[#011D1C] text-xs font-medium inline-flex items-center gap-1"
            >
              <span>{isSignedIn ? "Open studio" : "Start"}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              className="h-9 w-9 rounded-[6px] border border-[#003734] bg-[#011D1C]/80 text-[#FFFFFF] inline-flex items-center justify-center"
            >
              <Menu size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 bg-[#011D1C] text-[#FFFFFF] flex flex-col p-6"
        >
          <div className="flex items-center justify-between h-12">
            <div className="flex items-center gap-2.5 font-medium">
              <VeloraLogo size={24} />
              <span>Velora</span>
            </div>
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMobileOpen(false)}
              className="h-9 w-9 rounded-[6px] border border-[#003734] inline-flex items-center justify-center"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <nav className="flex-1 flex flex-col justify-center gap-6">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-2xl font-medium tracking-tight text-[#EDFFFE]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="pt-6 border-t border-[#003734] flex flex-col gap-3">
            <Link
              href={isSignedIn ? "/studio" : "/signup"}
              onClick={() => setMobileOpen(false)}
              className="h-11 rounded-[6px] bg-[#CBFFFC] text-[#011D1C] text-sm font-medium flex items-center justify-center gap-2"
            >
              <span>{isSignedIn ? "Open studio" : "Start creating"}</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            {!isSignedIn ? (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="h-11 rounded-[6px] border border-[#003734] text-sm flex items-center justify-center text-[#BBC7C6]"
              >
                Sign in
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
