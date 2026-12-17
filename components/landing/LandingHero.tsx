"use client";

import { ArrowUpRight, Pause, Play } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";

const ParticleCanvas = dynamic(
  () => import("./ParticleCanvas.tsx").then((m) => m.ParticleCanvas),
  { ssr: false }
);

export function LandingHero({ isSignedIn }: { isSignedIn: boolean }) {
  const [paused, setPaused] = useState(false);

  return (
    <section
      id="top"
      className="relative min-h-[100dvh] bg-[#012624] text-[#FFFFFF] overflow-hidden flex flex-col justify-between pt-24 pb-10"
    >
      <div className="absolute inset-y-0 right-0 w-full lg:w-[62%] pointer-events-none opacity-45 lg:opacity-100">
        <ParticleCanvas mode="sphere" paused={paused} className="w-full h-full" />
      </div>

      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-10 lg:px-16 flex-1 flex items-center">
        <div className="max-w-2xl space-y-7 py-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#00B0AB]">
            AI Creative Studio
          </p>

          <h1 className="text-[48px] sm:text-[72px] lg:text-[90px] font-medium leading-[1.02] tracking-[-0.04em] text-[#FFFFFF]">
            Imagine
            <br />
            in motion.
          </h1>

          <p className="text-base sm:text-lg text-[#BBC7C6] leading-[1.55] max-w-lg">
            Create images and videos, refine every detail, and keep your ideas
            together in one creative workspace.
          </p>

          <div className="flex flex-wrap items-center gap-5 pt-2">
            <Link
              href={isSignedIn ? "/studio" : "/signup"}
              className="group h-11 px-5 rounded-[6px] bg-gradient-to-r from-[#CBFFFC] via-[#EDFFFE] to-[#F0EEE9] text-[#011D1C] text-xs font-medium uppercase tracking-[0.08em] inline-flex items-center gap-2 hover:opacity-95 transition-opacity"
            >
              <span>{isSignedIn ? "Open studio" : "Start creating"}</span>
              <ArrowUpRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>

            <a
              href="#how-it-works"
              className="text-xs uppercase tracking-[0.1em] text-[#BBC7C6] hover:text-[#FFFFFF] border-b border-transparent hover:border-[#00B0AB] pb-1 transition-colors"
            >
              See how it works
            </a>
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-10 lg:px-16 flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-[#707777]">
        <span>Scroll to explore</span>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={
              paused ? "Resume particle animation" : "Pause particle animation"
            }
            className="h-8 px-2.5 rounded-[6px] border border-[#003734] bg-[#011D1C]/70 text-[#BBC7C6] hover:text-[#FFFFFF] inline-flex items-center gap-1.5 cursor-pointer"
          >
            {paused ? (
              <Play size={12} aria-hidden="true" />
            ) : (
              <Pause size={12} aria-hidden="true" />
            )}
            <span>{paused ? "Resume" : "Pause"}</span>
          </button>
          <span className="text-[#BBC7C6]">01 / VELORA</span>
        </div>
      </div>
    </section>
  );
}
