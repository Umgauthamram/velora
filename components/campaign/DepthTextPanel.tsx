"use client";

import { Brush, Eraser, Layers, Trash2 } from "lucide-react";

interface DepthTextPanelProps {
  isMaskPainting: boolean;
  maskBrushMode: "keep" | "erase";
  maskBrushSize: number; // normalized 0.02..0.2
  strokeCount: number;
  onTogglePainting: () => void;
  onChangeBrushMode: (mode: "keep" | "erase") => void;
  onChangeBrushSize: (size: number) => void;
  onClearMask: () => void;
}

export function DepthTextPanel({
  isMaskPainting,
  maskBrushMode,
  maskBrushSize,
  strokeCount,
  onTogglePainting,
  onChangeBrushMode,
  onChangeBrushSize,
  onClearMask,
}: DepthTextPanelProps) {
  return (
    <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
          <Layers size={14} className="text-[var(--accent-brand)]" />
          <span>Depth Text</span>
        </div>
        <span className="text-[10px] text-[var(--text-muted)]">
          Manual mask
        </span>
      </div>

      <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
        Paint over your product so headline typography appears behind it.
        Processed locally in your browser.
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onTogglePainting}
          className={`flex-1 h-8 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer ${
            isMaskPainting
              ? "border-[var(--accent-brand)] bg-[var(--accent-brand)] text-[#042f2e]"
              : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent-brand)]"
          }`}
        >
          <Brush size={13} />
          <span>{isMaskPainting ? "Done painting" : "Paint subject"}</span>
        </button>
        {strokeCount > 0 ? (
          <button
            type="button"
            onClick={onClearMask}
            title="Clear mask"
            className="h-8 w-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] inline-flex items-center justify-center hover:border-red-400 hover:text-red-400 cursor-pointer"
          >
            <Trash2 size={13} />
          </button>
        ) : null}
      </div>

      {isMaskPainting ? (
        <div className="space-y-2 pt-1">
          <div className="grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => onChangeBrushMode("keep")}
              className={`h-7 rounded-md border text-[11px] inline-flex items-center justify-center gap-1 cursor-pointer ${
                maskBrushMode === "keep"
                  ? "border-[var(--accent-brand)] bg-[var(--accent-brand)]/15 text-[var(--text-primary)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
              }`}
            >
              <Brush size={12} />
              <span>Reveal</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeBrushMode("erase")}
              className={`h-7 rounded-md border text-[11px] inline-flex items-center justify-center gap-1 cursor-pointer ${
                maskBrushMode === "erase"
                  ? "border-[var(--accent-brand)] bg-[var(--accent-brand)]/15 text-[var(--text-primary)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
              }`}
            >
              <Eraser size={12} />
              <span>Erase</span>
            </button>
          </div>
          <label className="block space-y-0.5">
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Brush size</span>
              <span>{Math.round(maskBrushSize * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.02}
              max={0.2}
              step={0.01}
              value={maskBrushSize}
              onChange={(e) => onChangeBrushSize(Number(e.target.value))}
              className="w-full accent-[var(--accent-brand)] cursor-pointer"
            />
          </label>
        </div>
      ) : null}
    </div>
  );
}
