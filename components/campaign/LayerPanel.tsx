"use client";

import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Lock,
  Trash2,
  Unlock,
} from "lucide-react";
import type { CampaignLayer } from "../../lib/campaign/types.ts";

interface LayerPanelProps {
  layers: CampaignLayer[];
  selectedLayerId: string | null;
  onSelect: (layerId: string) => void;
  onToggleVisibility: (layerId: string) => void;
  onToggleLock: (layerId: string) => void;
  onMoveForward: (layerId: string) => void;
  onMoveBackward: (layerId: string) => void;
  onDuplicate: (layerId: string) => void;
  onDelete: (layerId: string) => void;
}

export function LayerPanel({
  layers,
  selectedLayerId,
  onSelect,
  onToggleVisibility,
  onToggleLock,
  onMoveForward,
  onMoveBackward,
  onDuplicate,
  onDelete,
}: LayerPanelProps) {
  const ordered = [...layers].reverse();

  return (
    <div className="space-y-1.5">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] px-1">
        Layers
      </h2>
      <div className="space-y-1">
        {ordered.map((layer) => {
          const isSelected = layer.id === selectedLayerId;
          const isBackground = layer.type === "background";
          return (
            <div
              key={layer.id}
              onClick={() => onSelect(layer.id)}
              className={`group flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs cursor-pointer border transition-colors ${
                isSelected
                  ? "border-[var(--accent-brand)] bg-[var(--accent-brand)]/10 text-[var(--text-primary)]"
                  : "border-transparent hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
              }`}
            >
              <span className="truncate font-medium">{layer.name}</span>
              <div
                className="flex items-center gap-0.5 shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => onToggleVisibility(layer.id)}
                  title={layer.visible ? "Hide layer" : "Show layer"}
                  className="p-1 rounded hover:bg-[var(--bg-card)] cursor-pointer"
                >
                  {layer.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                </button>
                {!isBackground ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onToggleLock(layer.id)}
                      title={layer.locked ? "Unlock layer" : "Lock layer"}
                      className="p-1 rounded hover:bg-[var(--bg-card)] cursor-pointer"
                    >
                      {layer.locked ? <Lock size={13} /> : <Unlock size={13} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveForward(layer.id)}
                      title="Bring forward"
                      className="p-1 rounded hover:bg-[var(--bg-card)] cursor-pointer"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveBackward(layer.id)}
                      title="Send backward"
                      className="p-1 rounded hover:bg-[var(--bg-card)] cursor-pointer"
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicate(layer.id)}
                      title="Duplicate layer"
                      className="p-1 rounded hover:bg-[var(--bg-card)] cursor-pointer"
                    >
                      <Copy size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(layer.id)}
                      title="Delete layer"
                      className="p-1 rounded hover:bg-[var(--bg-card)] hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
