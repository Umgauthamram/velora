"use client";

import {
  CAMPAIGN_FONT_OPTIONS,
  TYPOGRAPHY_PRESETS,
} from "../../lib/campaign/typography.ts";
import type { CampaignLayer, ImageFitMode } from "../../lib/campaign/types.ts";

interface PropertiesPanelProps {
  layer: CampaignLayer | null;
  onChange: (layerId: string, patch: Partial<CampaignLayer>) => void;
}

export function PropertiesPanel({ layer, onChange }: PropertiesPanelProps) {
  if (!layer) {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 text-xs text-[var(--text-secondary)]">
        Select a layer on the canvas or in the Layers list to edit its
        properties.
      </div>
    );
  }

  const isTextLike =
    layer.type === "brand-text" ||
    layer.type === "headline" ||
    layer.type === "supporting-text" ||
    layer.type === "cta";

  return (
    <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-[var(--text-primary)]">
          {layer.name}
        </span>
        <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
          {layer.type}
        </span>
      </div>

      {isTextLike ? (
        <div className="space-y-2">
          <label className="block space-y-1">
            <span className="text-[var(--text-secondary)]">Text</span>
            <textarea
              rows={2}
              value={layer.text ?? ""}
              onChange={(e) => onChange(layer.id, { text: e.target.value })}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-brand)]"
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1">
              <span className="text-[var(--text-secondary)]">Font size</span>
              <input
                type="number"
                min={10}
                max={280}
                value={layer.fontSize ?? 24}
                onChange={(e) =>
                  onChange(layer.id, {
                    fontSize: Math.max(10, Number(e.target.value) || 24),
                  })
                }
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[var(--text-secondary)]">Text colour</span>
              <input
                type="color"
                value={layer.fill ?? "#ffffff"}
                onChange={(e) => onChange(layer.id, { fill: e.target.value })}
                className="h-8 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-0.5 cursor-pointer"
              />
            </label>
          </div>
          <div className="space-y-1">
            <span className="text-[var(--text-secondary)] block">Presets</span>
            <div className="flex flex-wrap gap-1">
              {TYPOGRAPHY_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onChange(layer.id, preset.patch)}
                  className="px-2 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[10px] hover:border-[var(--accent-brand)] cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
          <label className="block space-y-1">
            <span className="text-[var(--text-secondary)]">Font family</span>
            <select
              value={layer.fontFamily ?? CAMPAIGN_FONT_OPTIONS[4].value}
              onChange={(e) =>
                onChange(layer.id, { fontFamily: e.target.value })
              }
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-1.5 text-xs"
            >
              {CAMPAIGN_FONT_OPTIONS.map((font) => (
                <option key={font.id} value={font.value}>
                  {font.label}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1">
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Tracking</span>
                <span>{Math.round(layer.letterSpacing ?? 0)}</span>
              </div>
              <input
                type="range"
                min={-6}
                max={28}
                step={1}
                value={layer.letterSpacing ?? 0}
                onChange={(e) =>
                  onChange(layer.id, { letterSpacing: Number(e.target.value) })
                }
                className="w-full accent-[var(--accent-brand)] cursor-pointer"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Line height</span>
                <span>{(layer.lineHeight ?? 1.18).toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.8}
                max={2}
                step={0.05}
                value={layer.lineHeight ?? 1.18}
                onChange={(e) =>
                  onChange(layer.id, { lineHeight: Number(e.target.value) })
                }
                className="w-full accent-[var(--accent-brand)] cursor-pointer"
              />
            </label>
          </div>
          <div className="grid grid-cols-3 gap-1">
            <button
              type="button"
              onClick={() =>
                onChange(layer.id, {
                  textTransform:
                    layer.textTransform === "uppercase" ? "none" : "uppercase",
                })
              }
              className={`h-7 rounded-md border text-[10px] cursor-pointer ${
                layer.textTransform === "uppercase"
                  ? "border-[var(--accent-brand)] bg-[var(--accent-brand)]/15 text-[var(--text-primary)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
              }`}
            >
              AA Upper
            </button>
            <button
              type="button"
              onClick={() =>
                onChange(layer.id, {
                  fontStyle: layer.fontStyle === "italic" ? "normal" : "italic",
                })
              }
              className={`h-7 rounded-md border text-[10px] italic cursor-pointer ${
                layer.fontStyle === "italic"
                  ? "border-[var(--accent-brand)] bg-[var(--accent-brand)]/15 text-[var(--text-primary)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
              }`}
            >
              Italic
            </button>
            <button
              type="button"
              onClick={() =>
                onChange(layer.id, {
                  strokeWidth: (layer.strokeWidth ?? 0) > 0 ? 0 : 2,
                  stroke: layer.stroke ?? "#ffffff",
                })
              }
              className={`h-7 rounded-md border text-[10px] cursor-pointer ${
                (layer.strokeWidth ?? 0) > 0
                  ? "border-[var(--accent-brand)] bg-[var(--accent-brand)]/15 text-[var(--text-primary)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
              }`}
            >
              Outline
            </button>
          </div>
          {layer.type !== "cta" ? (
            <div className="space-y-1">
              <span className="text-[var(--text-secondary)]">Depth order</span>
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => onChange(layer.id, { behindSubject: false })}
                  className={`h-7 rounded-md border text-[11px] cursor-pointer ${
                    !layer.behindSubject
                      ? "border-[var(--accent-brand)] bg-[var(--accent-brand)]/15 text-[var(--text-primary)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
                  }`}
                >
                  In front of subject
                </button>
                <button
                  type="button"
                  onClick={() => onChange(layer.id, { behindSubject: true })}
                  className={`h-7 rounded-md border text-[11px] cursor-pointer ${
                    layer.behindSubject
                      ? "border-[var(--accent-brand)] bg-[var(--accent-brand)]/15 text-[var(--text-primary)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
                  }`}
                >
                  Behind subject
                </button>
              </div>
            </div>
          ) : null}
          {layer.type !== "cta" ? (
            <div className="space-y-1">
              <span className="text-[var(--text-secondary)]">Alignment</span>
              <div className="grid grid-cols-3 gap-1">
                {(["left", "center", "right"] as const).map((align) => (
                  <button
                    key={align}
                    type="button"
                    onClick={() => onChange(layer.id, { align })}
                    className={`h-7 rounded-md border text-[11px] capitalize cursor-pointer ${
                      (layer.align ?? "left") === align
                        ? "border-[var(--accent-brand)] bg-[var(--accent-brand)]/15 text-[var(--text-primary)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {align}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {layer.type === "background" ||
      layer.type === "cta" ||
      layer.type === "shape" ||
      layer.type === "overlay" ? (
        <div className="grid grid-cols-2 gap-2">
          <label className="block space-y-1">
            <span className="text-[var(--text-secondary)]">
              {layer.type === "background" ? "Primary colour" : "Fill colour"}
            </span>
            <input
              type="color"
              value={layer.backgroundColor ?? "#14b8a6"}
              onChange={(e) =>
                onChange(layer.id, { backgroundColor: e.target.value })
              }
              className="h-8 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-0.5 cursor-pointer"
            />
          </label>
          {layer.type === "background" || layer.type === "overlay" ? (
            <label className="block space-y-1">
              <span className="text-[var(--text-secondary)]">Gradient end</span>
              <input
                type="color"
                value={layer.gradientTo ?? layer.backgroundColor ?? "#1e293b"}
                onChange={(e) =>
                  onChange(layer.id, { gradientTo: e.target.value })
                }
                className="h-8 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-0.5 cursor-pointer"
              />
            </label>
          ) : null}
        </div>
      ) : null}

      {layer.type === "source-image" || layer.type === "logo" ? (
        <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[var(--text-secondary)]">Image fit</span>
            <button
              type="button"
              onClick={() =>
                onChange(layer.id, {
                  fitMode: layer.type === "logo" ? "fit" : "fill",
                  imageZoom: 1,
                  focalX: 0.5,
                  focalY: 0.5,
                  rotation: 0,
                  flipX: false,
                })
              }
              className="text-[10px] text-[var(--accent-brand)] hover:underline cursor-pointer"
            >
              Reset
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {(["fit", "fill", "original"] as ImageFitMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onChange(layer.id, { fitMode: mode })}
                className={`h-7 rounded-md border text-[11px] capitalize cursor-pointer ${
                  (layer.fitMode ?? (layer.type === "logo" ? "fit" : "fill")) ===
                  mode
                    ? "border-[var(--accent-brand)] bg-[var(--accent-brand)]/15 text-[var(--text-primary)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
          <label className="block space-y-1">
            <div className="flex items-center justify-between text-[var(--text-secondary)]">
              <span>Image zoom</span>
              <span>{(layer.imageZoom ?? 1).toFixed(2)}×</span>
            </div>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={layer.imageZoom ?? 1}
              onChange={(e) =>
                onChange(layer.id, { imageZoom: Number(e.target.value) })
              }
              className="w-full accent-[var(--accent-brand)] cursor-pointer"
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1">
              <div className="flex items-center justify-between text-[var(--text-secondary)]">
                <span>Crop X</span>
                <span>{Math.round((layer.focalX ?? 0.5) * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={layer.focalX ?? 0.5}
                onChange={(e) =>
                  onChange(layer.id, { focalX: Number(e.target.value) })
                }
                className="w-full accent-[var(--accent-brand)] cursor-pointer"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex items-center justify-between text-[var(--text-secondary)]">
                <span>Crop Y</span>
                <span>{Math.round((layer.focalY ?? 0.5) * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={layer.focalY ?? 0.5}
                onChange={(e) =>
                  onChange(layer.id, { focalY: Number(e.target.value) })
                }
                className="w-full accent-[var(--accent-brand)] cursor-pointer"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1">
              <div className="flex items-center justify-between text-[var(--text-secondary)]">
                <span>Rotation</span>
                <span>{Math.round(layer.rotation)}°</span>
              </div>
              <input
                type="range"
                min={-180}
                max={180}
                step={1}
                value={layer.rotation}
                onChange={(e) =>
                  onChange(layer.id, { rotation: Number(e.target.value) })
                }
                className="w-full accent-[var(--accent-brand)] cursor-pointer"
              />
            </label>
            <div className="space-y-1">
              <span className="text-[var(--text-secondary)] block">Flip</span>
              <button
                type="button"
                onClick={() => onChange(layer.id, { flipX: !layer.flipX })}
                className={`h-7 w-full rounded-md border text-[11px] cursor-pointer ${
                  layer.flipX
                    ? "border-[var(--accent-brand)] bg-[var(--accent-brand)]/15 text-[var(--text-primary)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
                }`}
              >
                {layer.flipX ? "Flipped" : "Normal"}
              </button>
            </div>
          </div>
          <label className="block space-y-1">
            <div className="flex items-center justify-between text-[var(--text-secondary)]">
              <span>Corner radius</span>
              <span>{Math.round(layer.borderRadius ?? 0)}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={64}
              step={2}
              value={layer.borderRadius ?? 0}
              onChange={(e) =>
                onChange(layer.id, { borderRadius: Number(e.target.value) })
              }
              className="w-full accent-[var(--accent-brand)] cursor-pointer"
            />
          </label>
        </div>
      ) : null}

      <label className="block space-y-1">
        <div className="flex items-center justify-between text-[var(--text-secondary)]">
          <span>Opacity</span>
          <span>{Math.round(layer.opacity * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={layer.opacity}
          onChange={(e) =>
            onChange(layer.id, { opacity: Number(e.target.value) })
          }
          className="w-full accent-[var(--accent-brand)] cursor-pointer"
        />
      </label>
    </div>
  );
}
