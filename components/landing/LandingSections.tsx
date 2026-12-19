"use client";

import {
  ArrowUpRight,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { VeloraLogo } from "../ui/VeloraLogo.tsx";
import {
  FAQ_ITEMS,
  GALLERY_EXAMPLES,
  JOURNEY_STEPS,
  LANDING_CAPABILITIES,
  LANDING_SKILLS,
} from "./landing-data.ts";

const ParticleCanvas = dynamic(
  () => import("./ParticleCanvas.tsx").then((m) => m.ParticleCanvas),
  { ssr: false }
);

function SectionLabel({ children }: { children: string }) {
  return (
    <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#00B0AB]">
      {children}
    </p>
  );
}

export function KineticTypography() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const progress = Math.min(
        1,
        Math.max(0, (window.innerHeight - rect.top) / (window.innerHeight + rect.height))
      );
      setOffset((progress - 0.5) * 48);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section
      ref={sectionRef}
      className="bg-[#012624] text-[#FFFFFF] py-24 sm:py-32 overflow-hidden border-t border-[#003734]/60"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 space-y-10">
        <SectionLabel>The Creative Process</SectionLabel>

        <div className="space-y-2 select-none">
          <p
            className="text-[52px] sm:text-[96px] lg:text-[148px] font-medium leading-[0.96] tracking-[-0.046em] text-[#EDFFFE] transition-transform duration-150"
            style={{ transform: `translate3d(${offset * 0.6}px, 0, 0)` }}
          >
            Imagine.
          </p>
          <p
            className="text-[52px] sm:text-[96px] lg:text-[148px] font-medium leading-[0.96] tracking-[-0.046em] text-[#00B0AB] transition-transform duration-150"
            style={{ transform: `translate3d(${-offset * 0.45}px, 0, 0)` }}
          >
            Create.
          </p>
          <p
            className="text-[52px] sm:text-[96px] lg:text-[148px] font-medium leading-[0.96] tracking-[-0.046em] text-[#FFFFFF] transition-transform duration-150"
            style={{ transform: `translate3d(${offset * 0.35}px, 0, 0)` }}
          >
            Refine.
          </p>
        </div>

        <p className="max-w-xl text-base sm:text-lg text-[#BBC7C6] leading-[1.55]">
          Start with a simple idea. Describe what you want, explore the result,
          and guide every change through conversation.
        </p>
      </div>
    </section>
  );
}

const DEMO_STAGES = [
  {
    id: 0,
    label: "1. Prompt",
    userPrompt:
      "Create one photo of a matte black perfume bottle on pale stone in soft morning light.",
    status: "Preparing",
    resultTitle: "Submitting request to Studio",
    isEdited: false,
  },
  {
    id: 1,
    label: "2. Generating",
    userPrompt:
      "Create one photo of a matte black perfume bottle on pale stone in soft morning light.",
    status: "Generating",
    resultTitle: "Streaming live progress (1 image ticket reserved)",
    isEdited: false,
  },
  {
    id: 2,
    label: "3. Product Photo",
    userPrompt:
      "Create one photo of a matte black perfume bottle on pale stone in soft morning light.",
    status: "Completed",
    resultTitle: "v1 · Matte Noir Bottle on Pale Stone",
    isEdited: false,
  },
  {
    id: 3,
    label: "4. Warm Light Edit",
    userPrompt:
      "Make the lighting warmer and keep the bottle label consistent.",
    status: "Completed",
    resultTitle: "v2 · Warm Golden Rim Light (Linked to v1)",
    isEdited: true,
  },
  {
    id: 4,
    label: "5. Compare & Save",
    userPrompt: "Compare v1 and v2, then save to Perfume Campaign.",
    status: "Saved",
    resultTitle: "Saved to private project: Perfume Campaign",
    isEdited: true,
  },
] as const;

export function StudioShowcase() {
  const [stageIndex, setStageIndex] = useState(2);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setStageIndex((prev) => {
        if (prev >= DEMO_STAGES.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);
    return () => clearInterval(timer);
  }, [playing]);

  const stage = DEMO_STAGES[stageIndex];

  return (
    <section
      id="studio-demo"
      className="bg-[#011D1C] text-[#FFFFFF] py-20 sm:py-28 border-t border-[#003734]/60"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            <SectionLabel>The Studio</SectionLabel>
            <h2 className="text-[36px] sm:text-[56px] font-medium leading-[1.04] tracking-[-0.04em]">
              One conversation.
              <br />
              Endless possibilities.
            </h2>
            <p className="text-base text-[#BBC7C6] leading-[1.55]">
              Generate, edit and animate your ideas without leaving the
              conversation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="h-9 px-3.5 rounded-[6px] border border-[#003734] bg-[#003734]/60 text-xs font-medium text-[#EDFFFE] inline-flex items-center gap-1.5 hover:border-[#00B0AB] cursor-pointer"
            >
              {playing ? (
                <Pause size={14} aria-hidden="true" />
              ) : (
                <Play size={14} aria-hidden="true" />
              )}
              <span>{playing ? "Pause walkthrough" : "Play walkthrough"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setStageIndex(0);
                setPlaying(true);
              }}
              aria-label="Restart walkthrough"
              className="h-9 px-3 rounded-[6px] border border-[#003734] text-xs text-[#BBC7C6] hover:text-[#FFFFFF] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Restart</span>
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-[#003734] bg-[#012624] overflow-hidden">
          <div className="h-12 px-5 border-b border-[#003734] flex items-center justify-between text-xs text-[#BBC7C6]">
            <div className="flex items-center gap-2.5">
              <VeloraLogo size={18} />
              <span className="font-medium text-[#FFFFFF]">
                Product photography
              </span>
            </div>
            <span className="uppercase tracking-[0.1em] text-[10px] text-[#00B0AB]">
              Interactive Preview · No credits used
            </span>
          </div>

          <div className="grid lg:grid-cols-12">
            <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-[#003734] bg-[#011D1C]/70 p-4 space-y-4">
              <div className="space-y-1 text-xs">
                {["New chat", "Studio", "Projects", "Skills", "Settings"].map(
                  (item, idx) => (
                    <div
                      key={item}
                      className={`h-8 px-2.5 rounded-[6px] flex items-center ${
                        idx === 1
                          ? "bg-[#003734] text-[#EDFFFE] font-medium"
                          : "text-[#BBC7C6]"
                      }`}
                    >
                      {item}
                    </div>
                  )
                )}
              </div>
              <div className="pt-3 border-t border-[#003734] space-y-1.5">
                <p className="text-[10px] uppercase tracking-[0.12em] text-[#707777]">
                  Walkthrough stage
                </p>
                {DEMO_STAGES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setStageIndex(idx);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-[6px] text-xs transition-colors cursor-pointer ${
                      stageIndex === idx
                        ? "bg-[#003734] text-[#00B0AB] font-medium"
                        : "text-[#BBC7C6] hover:text-[#FFFFFF]"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </aside>

            <div className="lg:col-span-9 p-5 sm:p-8 space-y-6">
              <div className="rounded-xl border border-[#003734] bg-[#003734]/40 p-4 text-sm text-[#EDFFFE]">
                {stage.userPrompt}
              </div>

              <div className="rounded-xl border border-[#003734] bg-[#011D1C] p-5 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#00B0AB] font-medium">
                    {stage.status}
                  </span>
                  <span className="text-[#BBC7C6]">{stage.resultTitle}</span>
                </div>

                <div
                  className={`relative aspect-[16/9] rounded-xl border overflow-hidden flex flex-col justify-end p-5 text-left transition-colors duration-300 ${
                    stage.isEdited
                      ? "border-[#F0EEE9]/40"
                      : "border-[#003734]"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      stageIndex === 4
                        ? "/images/showcase/story-editorial.jpg"
                        : stage.isEdited
                          ? "/images/showcase/square-editorial.jpg"
                          : "/images/showcase/linkedin.jpg"
                    }
                    alt={stage.resultTitle}
                    className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-500 ${
                      stageIndex < 2
                        ? "opacity-35 blur-[2px] scale-[1.03]"
                        : stage.isEdited
                          ? "opacity-95 saturate-110 brightness-105 sepia-[0.18]"
                          : "opacity-95"
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#011D1C]/90 via-[#011D1C]/20 to-transparent"
                  />
                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-[#EDFFFE]">
                      {stageIndex < 2
                        ? "Generating preview..."
                        : stage.isEdited
                          ? "Warm golden-hour rim light on pale stone"
                          : "Matte black perfume bottle in soft morning light"}
                    </p>
                    {stageIndex < 2 ? (
                      <span className="h-2 w-2 rounded-full bg-[#00B0AB] animate-pulse shrink-0" />
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 text-xs text-[#BBC7C6]">
                  {["Edit", "Compare", "Animate", "Save"].map((action) => (
                    <span
                      key={action}
                      className="px-3 py-1.5 rounded-[6px] border border-[#003734] bg-[#012624]"
                    >
                      {action}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CapabilitiesSection({ isSignedIn }: { isSignedIn: boolean }) {
  const [sliderPos, setSliderPos] = useState(52);

  return (
    <section
      id="features"
      className="bg-[#012624] text-[#FFFFFF] py-20 sm:py-28 border-t border-[#003734]/60"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 space-y-14">
        <div className="space-y-4 max-w-2xl">
          <SectionLabel>What You Can Create</SectionLabel>
          <h2 className="text-[36px] sm:text-[56px] font-medium leading-[1.04] tracking-[-0.04em]">
            From imagination
            <br />
            to creation.
          </h2>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 divide-y divide-[#003734] border-y border-[#003734]">
            {LANDING_CAPABILITIES.map((cap) => (
              <div key={cap.id} className="py-5 space-y-1.5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-baseline gap-4">
                    <span className="text-xs font-mono text-[#00B0AB]">
                      {cap.number}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-medium tracking-tight">
                      {cap.title}
                    </h3>
                  </div>
                  <Link
                    href={isSignedIn ? "/studio" : "/signup"}
                    aria-label={`Try ${cap.title}`}
                    className="h-8 w-8 rounded-[6px] border border-[#003734] inline-flex items-center justify-center text-[#BBC7C6] hover:text-[#FFFFFF] hover:border-[#00B0AB]"
                  >
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </div>
                <p className="text-sm text-[#BBC7C6] pl-8">{cap.description}</p>
              </div>
            ))}
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-[#003734] bg-[#003734]/45 p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-[0.12em] text-[#00B0AB]">
                02 · Interactive comparison
              </span>
              <span className="text-[#BBC7C6]">Original vs. Warmer light</span>
            </div>

            <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-[#003734] bg-[#011D1C]">
              <div className="absolute inset-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/showcase/square-editorial.jpg"
                  alt="Refined warm golden rim light"
                  className="h-full w-full object-cover object-center brightness-105 contrast-105 saturate-125 sepia-[0.28]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent"
                />
                <span className="absolute bottom-3 right-3 rounded-full bg-black/55 backdrop-blur-sm border border-[#F0EEE9]/30 px-2.5 py-1 text-[11px] text-[#F0EEE9]">
                  Refined · Warm golden light
                </span>
              </div>

              <div
                className="absolute inset-0"
                style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/showcase/square-editorial.jpg"
                  alt="Original cool morning stone"
                  className="h-full w-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent"
                />
                <span className="absolute bottom-3 left-3 rounded-full bg-black/55 backdrop-blur-sm border border-[#00B0AB]/40 px-2.5 py-1 text-[11px] text-[#EDFFFE]">
                  Original · Cool stone
                </span>
              </div>

              <div
                className="absolute top-0 bottom-0 w-0.5 bg-[#CBFFFC] shadow-[0_0_8px_rgba(203,255,252,0.7)]"
                style={{ left: `${sliderPos}%` }}
              />
            </div>

            <div className="flex items-center gap-3 text-xs text-[#BBC7C6]">
              <span>Original</span>
              <input
                type="range"
                min={0}
                max={100}
                value={sliderPos}
                onChange={(e) => setSliderPos(Number(e.target.value))}
                aria-label="Before and after comparison slider"
                className="flex-1 accent-[#00B0AB]"
              />
              <span>Refined</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CreativeJourney() {
  const [activeStep, setActiveStep] = useState(0);
  const current = JOURNEY_STEPS[activeStep];

  return (
    <section
      id="how-it-works"
      className="bg-[#011D1C] text-[#FFFFFF] py-20 sm:py-28 border-t border-[#003734]/60"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 space-y-12">
        <div className="space-y-4 max-w-2xl">
          <SectionLabel>How It Works</SectionLabel>
          <h2 className="text-[36px] sm:text-[56px] font-medium leading-[1.04] tracking-[-0.04em]">
            From one idea
            <br />
            to the final frame.
          </h2>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-3">
            {JOURNEY_STEPS.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <button
                  key={step.number}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`w-full text-left rounded-xl border p-5 transition-colors cursor-pointer ${
                    isActive
                      ? "border-[#00B0AB] bg-[#003734]/50"
                      : "border-[#003734] bg-[#012624]/60 hover:border-[#00B0AB]/50"
                  }`}
                >
                  <div className="flex items-baseline gap-4">
                    <span className="text-lg font-light font-mono text-[#00B0AB]">
                      {step.number}
                    </span>
                    <div className="space-y-1">
                      <h3 className="text-lg font-medium text-[#FFFFFF]">
                        {step.title}
                      </h3>
                      <p className="text-sm text-[#BBC7C6]">{step.summary}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-6 lg:sticky lg:top-28 rounded-2xl border border-[#003734] bg-[#012624] p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-[#00B0AB]">
                STEP {current.number} · {current.title.toUpperCase()}
              </span>
              <span className="px-2.5 py-1 rounded-[6px] bg-[#003734] text-[#EDFFFE]">
                {current.status}
              </span>
            </div>

            <div className="relative aspect-[4/3] rounded-xl border border-[#003734] bg-[#011D1C] overflow-hidden flex flex-col justify-between p-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  [
                    "/images/showcase/linkedin.jpg",
                    "/images/showcase/square-editorial.jpg",
                    "/images/showcase/portrait-bold.jpg",
                    "/images/showcase/story-editorial.jpg",
                    "/images/showcase/square-editorial.jpg",
                  ][activeStep] ?? "/images/showcase/linkedin.jpg"
                }
                alt={current.previewTitle}
                className="absolute inset-0 h-full w-full object-cover object-center opacity-55 transition-all duration-500"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#011D1C]/95 via-[#011D1C]/55 to-[#011D1C]/70"
              />
              <p className="relative z-10 text-base font-medium text-[#EDFFFE]">
                {current.previewTitle}
              </p>
              <div className="relative z-10 space-y-3">
                <p className="text-sm text-[#E5E7EB] leading-relaxed">
                  {current.previewText}
                </p>
                <div className="h-1.5 rounded-full bg-[#003734]/90 overflow-hidden">
                  <div
                    className="h-full bg-[#00B0AB] transition-all duration-300"
                    style={{
                      width: `${((activeStep + 1) / JOURNEY_STEPS.length) * 100}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SkillsShowcase({ isSignedIn }: { isSignedIn: boolean }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selected = LANDING_SKILLS[selectedIndex];
  const destination = `/studio?skill=${encodeURIComponent(selected.id)}`;
  const href = isSignedIn
    ? destination
    : `/signup?callbackUrl=${encodeURIComponent(destination)}`;

  return (
    <section
      id="skills"
      className="bg-[#012624] text-[#FFFFFF] py-20 sm:py-28 border-t border-[#003734]/60"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 space-y-12">
        <div className="space-y-4 max-w-2xl">
          <SectionLabel>Creative Skills</SectionLabel>
          <h2 className="text-[36px] sm:text-[56px] font-medium leading-[1.04] tracking-[-0.04em]">
            A little direction
            <br />
            goes a long way.
          </h2>
          <p className="text-base text-[#BBC7C6]">
            Choose a creative skill to guide your generation with more precise
            instructions.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-2">
            {LANDING_SKILLS.map((skill, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={skill.name}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={`w-full text-left rounded-xl border px-5 py-4 transition-colors cursor-pointer ${
                    active
                      ? "border-[#00B0AB] bg-[#003734]"
                      : "border-[#003734] bg-[#011D1C]/60 hover:border-[#00B0AB]/50"
                  }`}
                >
                  <p className="text-base font-medium text-[#FFFFFF]">
                    {skill.name}
                  </p>
                  <p className="text-xs text-[#BBC7C6] mt-0.5">
                    {skill.description}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-[#003734] bg-[#003734]/45 p-6 sm:p-8 space-y-6">
            <div className="aspect-[16/10] rounded-xl border border-[#003734] bg-[#011D1C] p-6 flex flex-col justify-between relative overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full blur-3xl opacity-25"
                style={{ backgroundColor: selected.accent }}
              />
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#003734] bg-[#012624] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#00B0AB]">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: selected.accent }}
                  />
                  Prompt Blueprint
                </span>
                <span className="font-mono text-[10px] text-[#707777]">
                  0{selectedIndex + 1} / 0{LANDING_SKILLS.length}
                </span>
              </div>

              <div className="relative z-10 grid grid-cols-3 gap-2 my-2">
                {["Subject", "Lighting", "Composition"].map((step, i) => (
                  <div
                    key={step}
                    className="rounded-lg border border-[#003734] bg-[#012624]/85 px-3 py-2 space-y-1"
                  >
                    <p className="font-mono text-[10px] text-[#00B0AB]">
                      0{i + 1}
                    </p>
                    <p className="text-xs font-medium text-[#EDFFFE]">{step}</p>
                  </div>
                ))}
              </div>

              <div className="relative z-10 rounded-lg border border-[#003734] bg-[#012624]/90 p-3.5 space-y-1.5">
                <p className="text-[10px] uppercase tracking-[0.12em] text-[#00B0AB]">
                  {selected.name}
                </p>
                <p className="text-sm text-[#EDFFFE] leading-relaxed">
                  &ldquo;{selected.prompt}&rdquo;
                </p>
              </div>
            </div>

            <Link
              href={href}
              className="h-10 px-4 rounded-[6px] bg-[#CBFFFC] text-[#011D1C] text-xs font-medium uppercase tracking-[0.08em] inline-flex items-center gap-2 hover:opacity-95"
            >
              <span>Use skill</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CreativeGallery({ isSignedIn }: { isSignedIn: boolean }) {
  const [selected, setSelected] = useState<
    (typeof GALLERY_EXAMPLES)[number] | null
  >(null);

  return (
    <section
      id="gallery"
      className="bg-[#011D1C] text-[#FFFFFF] py-20 sm:py-28 border-t border-[#003734]/60"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 space-y-12">
        <div className="space-y-4 max-w-2xl">
          <SectionLabel>Creative Examples</SectionLabel>
          <h2 className="text-[36px] sm:text-[56px] font-medium leading-[1.04] tracking-[-0.04em]">
            Explore what&rsquo;s possible.
          </h2>
        </div>

        <div className="grid md:grid-cols-12 gap-4">
          {GALLERY_EXAMPLES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              className={`${item.aspect} group relative rounded-2xl border border-[#003734] overflow-hidden text-left p-6 flex flex-col justify-between transition-transform duration-300 cursor-pointer`}
              style={{ backgroundColor: item.tone }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt={item.title}
                className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/75"
              />
              <span className="relative z-10 text-[10px] uppercase tracking-[0.14em] text-[#E5E7EB] group-hover:text-[#EDFFFE]">
                {item.category}
              </span>
              <div className="relative z-10 space-y-1">
                <p className="text-lg font-medium text-[#FFFFFF]">
                  {item.title}
                </p>
                <span className="text-xs text-[#00B0AB] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                  View details →
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {selected ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#003734] bg-[#012624] p-6 space-y-5 text-[#FFFFFF]">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.12em] text-[#00B0AB]">
                {selected.category}
              </span>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setSelected(null)}
                className="h-8 w-8 rounded-[6px] border border-[#003734] inline-flex items-center justify-center text-[#BBC7C6]"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <div className="rounded-xl overflow-hidden border border-[#003734] bg-black/30 max-h-[45vh] flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selected.image}
                alt={selected.title}
                className="w-full h-full max-h-[45vh] object-contain"
              />
            </div>
            <h3 className="text-xl font-medium">{selected.title}</h3>
            <p className="text-sm text-[#BBC7C6] leading-relaxed">
              &ldquo;{selected.prompt}&rdquo;
            </p>
            <div className="text-xs text-[#707777] flex items-center justify-between">
              <span>Type: {selected.mediaType}</span>
              <span>{selected.model}</span>
            </div>
            <Link
              href={isSignedIn ? "/studio" : "/signup"}
              className="h-10 px-4 rounded-[6px] bg-[#CBFFFC] text-[#011D1C] text-xs font-medium uppercase tracking-[0.08em] inline-flex items-center gap-1.5"
            >
              <span>Use prompt</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export function ProjectsShowcase({ isSignedIn }: { isSignedIn: boolean }) {
  return (
    <section className="bg-[#012624] text-[#FFFFFF] py-20 sm:py-28 border-t border-[#003734]/60">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 space-y-10">
        <div className="space-y-4 max-w-2xl">
          <SectionLabel>Your Workspace</SectionLabel>
          <h2 className="text-[36px] sm:text-[56px] font-medium leading-[1.04] tracking-[-0.04em]">
            Keep every idea
            <br />
            within reach.
          </h2>
          <p className="text-base text-[#BBC7C6] leading-[1.55]">
            Organise your conversations, images and videos into projects. Pick
            up where you left off and keep refining your work.
          </p>
        </div>

        <div className="rounded-2xl border border-[#003734] bg-[#011D1C] p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs uppercase tracking-[0.12em] text-[#707777]">
              Demonstration workspace · Owner-isolated in Neon &amp; Upstash Blob
            </span>
            <Link
              href={isSignedIn ? "/projects" : "/signup"}
              className="h-9 px-3.5 rounded-[6px] border border-[#003734] bg-[#003734]/60 text-xs font-medium text-[#EDFFFE] inline-flex items-center gap-1.5 hover:border-[#00B0AB]"
            >
              <span>Continue creating</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {[
              {
                name: "Perfume Campaign",
                items: "2 saved versions",
                image: "/images/showcase/square-editorial.jpg",
              },
              {
                name: "Morning Stone Study",
                items: "3 saved versions",
                image: "/images/showcase/linkedin.jpg",
              },
              {
                name: "Launch Posters",
                items: "1 saved study",
                image: "/images/showcase/portrait-bold.jpg",
              },
            ].map((proj) => (
              <div
                key={proj.name}
                className="rounded-xl border border-[#003734] bg-[#012624] p-5 space-y-3"
              >
                <div className="aspect-[16/9] rounded-lg border border-[#003734] bg-[#003734]/40 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={proj.image}
                    alt={proj.name}
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                <p className="text-sm font-medium text-[#FFFFFF]">
                  {proj.name}
                </p>
                <p className="text-xs text-[#BBC7C6]">{proj.items}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="bg-[#012624] text-[#FFFFFF] py-20 sm:py-28 border-t border-[#003734]/60"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-4 space-y-4">
          <SectionLabel>Questions</SectionLabel>
          <h2 className="text-[36px] sm:text-[48px] font-medium leading-[1.05] tracking-[-0.04em]">
            Good to know.
          </h2>
        </div>

        <div className="lg:col-span-8 divide-y divide-[#003734] border-y border-[#003734]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="py-5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-base sm:text-lg font-medium text-[#EDFFFE]">
                    {item.q}
                  </span>
                  <span className="text-[#00B0AB] shrink-0">
                    {isOpen ? (
                      <Minus size={18} aria-hidden="true" />
                    ) : (
                      <Plus size={18} aria-hidden="true" />
                    )}
                  </span>
                </button>
                {isOpen ? (
                  <p className="pt-3 text-sm text-[#BBC7C6] leading-relaxed max-w-2xl">
                    {item.a}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FinalCTA({ isSignedIn }: { isSignedIn: boolean }) {
  return (
    <section className="relative bg-[#011D1C] text-[#FFFFFF] py-28 sm:py-36 overflow-hidden border-t border-[#003734]/60">
      <div className="absolute inset-0 pointer-events-none opacity-65">
        <ParticleCanvas mode="logoV" className="w-full h-full" />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 text-center space-y-6">
        <SectionLabel>Your Next Idea</SectionLabel>
        <h2 className="text-[44px] sm:text-[72px] font-medium leading-[1.02] tracking-[-0.04em]">
          What will you
          <br />
          create next?
        </h2>
        <p className="text-base text-[#BBC7C6] max-w-md mx-auto">
          Start with a few words. See where your imagination takes you.
        </p>
        <div className="pt-2">
          <Link
            href={isSignedIn ? "/studio" : "/signup"}
            className="h-11 px-6 rounded-[6px] bg-gradient-to-r from-[#CBFFFC] via-[#EDFFFE] to-[#F0EEE9] text-[#011D1C] text-xs font-medium uppercase tracking-[0.08em] inline-flex items-center gap-2 hover:opacity-95"
          >
            <span>Open Velora</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className="bg-[#011D1C] text-[#BBC7C6] border-t border-[#003734] pt-14 pb-8 overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 space-y-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-3 text-[#FFFFFF]">
            <VeloraLogo size={24} />
            <span className="font-medium">Velora</span>
            <span className="text-xs text-[#707777]">· Imagine in motion.</span>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-6 text-xs uppercase tracking-[0.1em]"
          >
            <Link href="/studio" className="hover:text-[#FFFFFF]">
              Studio
            </Link>
            <a href="#features" className="hover:text-[#FFFFFF]">
              Features
            </a>
            <Link href="/skills" className="hover:text-[#FFFFFF]">
              Skills
            </Link>
            <Link href="/projects" className="hover:text-[#FFFFFF]">
              Projects
            </Link>
            <Link href="/privacy" className="hover:text-[#FFFFFF]">
              Privacy
            </Link>
            <a
              href="mailto:amarchain32@gmail.com"
              className="hover:text-[#FFFFFF]"
            >
              Contact
            </a>
          </nav>
        </div>

        <div className="flex items-center justify-between text-xs text-[#707777]">
          <span>© 2026 Velora</span>
          <span>veloradotai.vercel.app</span>
        </div>

        <p
          aria-hidden="true"
          className="text-[72px] sm:text-[140px] lg:text-[210px] font-medium leading-[0.85] tracking-[-0.05em] text-[#003734]/60 select-none text-center"
        >
          VELORA
        </p>
      </div>
    </footer>
  );
}
