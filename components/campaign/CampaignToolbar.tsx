"use client";

import {
  Maximize2,
  Plus,
  Redo2,
  RotateCcw,
  Shapes,
  Type,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

interface CampaignToolbarProps {
  canUndo: boolean;
  canRedo: boolean;
  zoom: number;
  onUndo: () => void;
  onRedo: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
  onAddText: () => void;
  onAddShape: () => void;
  onAddOverlay: () => void;
  onReset: () => void;
}

export function CampaignToolbar({
  canUndo,
  canRedo,
  zoom,
  onUndo,
  onRedo,
  onZoomIn,
  onZoomOut,
  onFit,
  onAddText,
  onAddShape,
  onAddOverlay,
  onReset,
}: CampaignToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl/Cmd+Z)"
          className="h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] text-xs inline-flex items-center gap-1.5 disabled:opacity-40 hover:border-[var(--accent-brand)] cursor-pointer disabled:cursor-not-allowed"
        >
          <Undo2 size={14} />
          <span className="hidden sm:inline">Undo</span>
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo (Ctrl/Cmd+Shift+Z)"
          className="h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] text-xs inline-flex items-center gap-1.5 disabled:opacity-40 hover:border-[var(--accent-brand)] cursor-pointer disabled:cursor-not-allowed"
        >
          <Redo2 size={14} />
          <span className="hidden sm:inline">Redo</span>
        </button>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onAddText}
          className="h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] text-xs inline-flex items-center gap-1.5 hover:border-[var(--accent-brand)] cursor-pointer"
        >
          <Type size={14} />
          <span>Add text</span>
        </button>
        <button
          type="button"
          onClick={onAddShape}
          className="h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] text-xs inline-flex items-center gap-1.5 hover:border-[var(--accent-brand)] cursor-pointer"
        >
          <Shapes size={14} />
          <span>Add shape</span>
        </button>
        <button
          type="button"
          onClick={onAddOverlay}
          className="h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] text-xs inline-flex items-center gap-1.5 hover:border-[var(--accent-brand)] cursor-pointer"
        >
          <Plus size={14} />
          <span>Overlay</span>
        </button>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onZoomOut}
          title="Zoom out"
          className="h-8 w-8 rounded-lg border border-[var(--border-subtle)] inline-flex items-center justify-center hover:border-[var(--accent-brand)] cursor-pointer"
        >
          <ZoomOut size={14} />
        </button>
        <span className="w-12 text-center text-xs text-[var(--text-secondary)]">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={onZoomIn}
          title="Zoom in"
          className="h-8 w-8 rounded-lg border border-[var(--border-subtle)] inline-flex items-center justify-center hover:border-[var(--accent-brand)] cursor-pointer"
        >
          <ZoomIn size={14} />
        </button>
        <button
          type="button"
          onClick={onFit}
          title="Fit to workspace"
          className="h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] text-xs inline-flex items-center gap-1 hover:border-[var(--accent-brand)] cursor-pointer"
        >
          <Maximize2 size={14} />
          <span className="hidden sm:inline">Fit</span>
        </button>
        <button
          type="button"
          onClick={onReset}
          title="Reset composition"
          className="h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] text-xs inline-flex items-center gap-1 hover:border-red-400 hover:text-red-400 cursor-pointer"
        >
          <RotateCcw size={14} />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>
    </div>
  );
}
