"use client";

import {
  FILTER_PRESETS,
  buildCanvasFilterString,
} from "../../lib/campaign/filters.ts";
import type { CampaignImageFilters } from "../../lib/campaign/types.ts";

interface FiltersPanelProps {
  filters?: CampaignImageFilters;
  sourceUrl?: string;
  onChange: (filters: CampaignImageFilters) => void;
}

export function FiltersPanel({
  filters,
  sourceUrl,
  onChange,
}: FiltersPanelProps) {
  const current: CampaignImageFilters = filters ?? FILTER_PRESETS[0].filters;

  function patch(partial: Partial<CampaignImageFilters>) {
    onChange({ ...current, ...partial, preset: "custom" });
  }

  return (
    <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-[var(--text-primary)]">
          Photo Grade
        </span>
        <button
          type="button"
          onClick={() => onChange({ ...FILTER_PRESETS[0].filters })}
          className="text-[10px] text-[var(--accent-brand)] hover:underline cursor-pointer"
        >
          Reset
        </button>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {FILTER_PRESETS.map((preset) => {
          const active = (current.preset ?? "original") === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onChange({ ...preset.filters })}
              className={`group flex flex-col items-center gap-1 rounded-lg border p-1 cursor-pointer transition-colors ${
                active
                  ? "border-[var(--accent-brand)] bg-[var(--accent-brand)]/10"
                  : "border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--accent-brand)]/60"
              }`}
            >
              <div className="h-9 w-full rounded overflow-hidden bg-black/30">
                {sourceUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={sourceUrl}
                    alt=""
                    className="h-full w-full object-cover"
                    style={{
                      filter: buildCanvasFilterString(preset.filters),
                    }}
                  />
                ) : null}
              </div>
              <span className="text-[9px] leading-tight text-[var(--text-secondary)] truncate w-full text-center">
                {preset.name.split(" ")[0]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="space-y-2 pt-1">
        <label className="block space-y-0.5">
          <div className="flex justify-between text-[var(--text-secondary)]">
            <span>Brightness</span>
            <span>{Math.round((current.brightness ?? 0) * 100)}</span>
          </div>
          <input
            type="range"
            min={-0.4}
            max={0.4}
            step={0.02}
            value={current.brightness ?? 0}
            onChange={(e) => patch({ brightness: Number(e.target.value) })}
            className="w-full accent-[var(--accent-brand)] cursor-pointer"
          />
        </label>

        <label className="block space-y-0.5">
          <div className="flex justify-between text-[var(--text-secondary)]">
            <span>Contrast</span>
            <span>{Math.round(current.contrast ?? 0)}</span>
          </div>
          <input
            type="range"
            min={-50}
            max={60}
            step={2}
            value={current.contrast ?? 0}
            onChange={(e) => patch({ contrast: Number(e.target.value) })}
            className="w-full accent-[var(--accent-brand)] cursor-pointer"
          />
        </label>

        <label className="block space-y-0.5">
          <div className="flex justify-between text-[var(--text-secondary)]">
            <span>Saturation</span>
            <span>{Math.round((current.saturation ?? 0) * 100)}</span>
          </div>
          <input
            type="range"
            min={-1}
            max={1}
            step={0.05}
            value={current.saturation ?? 0}
            onChange={(e) => patch({ saturation: Number(e.target.value) })}
            className="w-full accent-[var(--accent-brand)] cursor-pointer"
          />
        </label>

        <label className="block space-y-0.5">
          <div className="flex justify-between text-[var(--text-secondary)]">
            <span>Warmth</span>
            <span>{Math.round((current.warmth ?? 0) * 100)}</span>
          </div>
          <input
            type="range"
            min={-1}
            max={1}
            step={0.05}
            value={current.warmth ?? 0}
            onChange={(e) => patch({ warmth: Number(e.target.value) })}
            className="w-full accent-[var(--accent-brand)] cursor-pointer"
          />
        </label>

        <label className="block space-y-0.5">
          <div className="flex justify-between text-[var(--text-secondary)]">
            <span>Vignette</span>
            <span>{Math.round((current.vignette ?? 0) * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={current.vignette ?? 0}
            onChange={(e) => patch({ vignette: Number(e.target.value) })}
            className="w-full accent-[var(--accent-brand)] cursor-pointer"
          />
        </label>

        <label className="block space-y-0.5">
          <div className="flex justify-between text-[var(--text-secondary)]">
            <span>Fade</span>
            <span>{Math.round((current.fade ?? 0) * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={current.fade ?? 0}
            onChange={(e) => patch({ fade: Number(e.target.value) })}
            className="w-full accent-[var(--accent-brand)] cursor-pointer"
          />
        </label>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => patch({ grayscale: !current.grayscale })}
            className={`flex-1 h-7 rounded-md border text-[11px] cursor-pointer ${
              current.grayscale
                ? "border-[var(--accent-brand)] bg-[var(--accent-brand)]/15 text-[var(--text-primary)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
            }`}
          >
            Grayscale
          </button>
          <button
            type="button"
            onClick={() => patch({ sepia: !current.sepia })}
            className={`flex-1 h-7 rounded-md border text-[11px] cursor-pointer ${
              current.sepia
                ? "border-[var(--accent-brand)] bg-[var(--accent-brand)]/15 text-[var(--text-primary)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
            }`}
          >
            Warm Film
          </button>
        </div>
      </div>
    </div>
  );
}
