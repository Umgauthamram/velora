"use client";

import { Columns2, Download, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function ImageCompareModal({
  originalUrl,
  refinedUrl,
  prompt,
  onKeepChoice,
  onClose,
}: {
  originalUrl: string;
  refinedUrl: string;
  prompt: string;
  onKeepChoice: (choice: "original" | "refined") => void;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<"side-by-side" | "slider">("side-by-side");
  const [sliderPos, setSliderPos] = useState(50);
  const [originalError, setOriginalError] = useState(false);
  const [refinedError, setRefinedError] = useState(false);
  const [dragging, setDragging] = useState(false);
  const sliderContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      } else if (mode === "slider" && e.key === "ArrowLeft") {
        setSliderPos((p) => Math.max(0, p - 5));
      } else if (mode === "slider" && e.key === "ArrowRight") {
        setSliderPos((p) => Math.min(100, p + 5));
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mode, onClose]);

  function updateSliderFromPointer(clientX: number) {
    const el = sliderContainerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(0, Math.min(100, Math.round(pct))));
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Compare image versions"
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-5xl rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden flex flex-col max-h-[90dvh]">
        <header className="h-14 px-5 border-b border-[var(--border-subtle)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-sm sm:text-base font-medium">
              Compare versions
            </h2>
            <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] p-0.5">
              <button
                type="button"
                onClick={() => setMode("side-by-side")}
                className={`h-8 px-2.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                  mode === "side-by-side"
                    ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                <Columns2 size={14} aria-hidden="true" />
                <span>Side by side</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("slider")}
                className={`h-8 px-2.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                  mode === "slider"
                    ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                <SlidersHorizontal size={14} aria-hidden="true" />
                <span>Split slider</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close comparison"
            onClick={onClose}
            className="h-8 w-8 rounded-lg border border-[var(--border-subtle)] inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {mode === "side-by-side" ? (
            <div className="grid md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] p-3 space-y-2">
                <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <span>Original</span>
                  <a
                    href={originalUrl}
                    download="velora-original.png"
                    className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
                  >
                    <Download size={12} aria-hidden="true" />
                    <span>Download</span>
                  </a>
                </div>
                {originalError ? (
                  <div className="rounded-lg border border-amber-300/60 dark:border-amber-800/60 bg-amber-100/40 dark:bg-amber-950/30 p-6 text-center text-xs text-[var(--text-secondary)]">
                    Original image could not be loaded or its temporary link has expired.
                  </div>
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={originalUrl}
                    alt="Original version"
                    onError={() => setOriginalError(true)}
                    className="w-full rounded-lg object-contain max-h-[420px]"
                  />
                )}
              </div>

              <div className="rounded-xl border border-[var(--accent-brand)]/60 bg-[var(--bg-sidebar)] p-3 space-y-2">
                <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <span className="text-[var(--accent-brand)] font-medium">
                    Refined
                  </span>
                  <a
                    href={refinedUrl}
                    download="velora-refined.png"
                    className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
                  >
                    <Download size={12} aria-hidden="true" />
                    <span>Download</span>
                  </a>
                </div>
                {refinedError ? (
                  <div className="rounded-lg border border-amber-300/60 dark:border-amber-800/60 bg-amber-100/40 dark:bg-amber-950/30 p-6 text-center text-xs text-[var(--text-secondary)]">
                    Refined image could not be loaded or its temporary link has expired.
                  </div>
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={refinedUrl}
                    alt="Refined version"
                    onError={() => setRefinedError(true)}
                    className="w-full rounded-lg object-contain max-h-[420px]"
                  />
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div
                ref={sliderContainerRef}
                onPointerDown={(e) => {
                  setDragging(true);
                  e.currentTarget.setPointerCapture(e.pointerId);
                  updateSliderFromPointer(e.clientX);
                }}
                onPointerMove={(e) => {
                  if (dragging) updateSliderFromPointer(e.clientX);
                }}
                onPointerUp={() => setDragging(false)}
                onPointerCancel={() => setDragging(false)}
                className="relative w-full max-w-3xl mx-auto aspect-[4/3] rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] select-none touch-none cursor-ew-resize"
              >
                {refinedError || originalError ? (
                  <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-xs text-[var(--text-secondary)]">
                    One or both images could not be loaded or their temporary links have expired.
                  </div>
                ) : (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={refinedUrl}
                      alt="Refined version"
                      onError={() => setRefinedError(true)}
                      className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                    />
                    <div
                      className="absolute inset-0 overflow-hidden pointer-events-none"
                      style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={originalUrl}
                        alt="Original version"
                        onError={() => setOriginalError(true)}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-[var(--accent-brand)] pointer-events-none"
                      style={{ left: `${sliderPos}%` }}
                    />
                  </>
                )}
              </div>

              <div className="max-w-3xl mx-auto flex items-center gap-3 text-xs text-[var(--text-secondary)]">
                <span>Original</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={sliderPos}
                  onChange={(e) => setSliderPos(Number(e.target.value))}
                  aria-label="Comparison split position"
                  className="flex-1 accent-[var(--accent-brand)]"
                />
                <span>Refined</span>
              </div>
            </div>
          )}

          <p className="text-xs text-[var(--text-secondary)]">{prompt}</p>
        </div>

        <footer className="px-5 py-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => onKeepChoice("original")}
            className="h-9 px-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] text-xs font-medium hover:opacity-90 cursor-pointer"
          >
            Keep original
          </button>
          <button
            type="button"
            onClick={() => onKeepChoice("refined")}
            className="h-9 px-4 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-xs font-medium hover:opacity-90 cursor-pointer"
          >
            Keep refined
          </button>
        </footer>
      </div>
    </div>
  );
}
