import type { CampaignImageFilters } from "./types.ts";

export interface FilterPreset {
  id: string;
  name: string;
  filters: CampaignImageFilters;
}

export const FILTER_PRESETS: FilterPreset[] = [
  {
    id: "original",
    name: "Original",
    filters: {
      preset: "original",
      brightness: 0,
      contrast: 0,
      saturation: 0,
      warmth: 0,
      blur: 0,
      vignette: 0,
      fade: 0,
      grayscale: false,
      sepia: false,
    },
  },
  {
    id: "studio-clean",
    name: "Studio Clean",
    filters: {
      preset: "studio-clean",
      brightness: 0.06,
      contrast: 12,
      saturation: 0.05,
      warmth: 0,
      blur: 0,
      vignette: 0,
      fade: 0,
      grayscale: false,
      sepia: false,
    },
  },
  {
    id: "warm-ivory",
    name: "Warm Ivory",
    filters: {
      preset: "warm-ivory",
      brightness: 0.05,
      contrast: 6,
      saturation: -0.1,
      warmth: 0.25,
      blur: 0,
      vignette: 0.12,
      fade: 0.08,
      grayscale: false,
      sepia: false,
    },
  },
  {
    id: "cinematic",
    name: "Cinematic",
    filters: {
      preset: "cinematic",
      brightness: -0.04,
      contrast: 22,
      saturation: -0.18,
      warmth: 0.12,
      blur: 0,
      vignette: 0.35,
      fade: 0.04,
      grayscale: false,
      sepia: false,
    },
  },
  {
    id: "midnight",
    name: "Midnight",
    filters: {
      preset: "midnight",
      brightness: -0.14,
      contrast: 24,
      saturation: -0.35,
      warmth: -0.18,
      blur: 0,
      vignette: 0.45,
      fade: 0,
      grayscale: false,
      sepia: false,
    },
  },
  {
    id: "monochrome",
    name: "Monochrome",
    filters: {
      preset: "monochrome",
      brightness: 0.02,
      contrast: 20,
      saturation: -1,
      warmth: 0,
      blur: 0,
      vignette: 0.2,
      fade: 0,
      grayscale: true,
      sepia: false,
    },
  },
  {
    id: "vintage-film",
    name: "Vintage Film",
    filters: {
      preset: "vintage-film",
      brightness: 0.04,
      contrast: -6,
      saturation: -0.22,
      warmth: 0.3,
      blur: 0,
      vignette: 0.28,
      fade: 0.18,
      grayscale: false,
      sepia: true,
    },
  },
];

export function hasActiveFilters(filters?: CampaignImageFilters): boolean {
  if (!filters) return false;
  return (
    Boolean(filters.grayscale) ||
    Boolean(filters.sepia) ||
    (filters.brightness ?? 0) !== 0 ||
    (filters.contrast ?? 0) !== 0 ||
    (filters.saturation ?? 0) !== 0 ||
    (filters.warmth ?? 0) !== 0 ||
    (filters.blur ?? 0) > 0 ||
    (filters.vignette ?? 0) > 0 ||
    (filters.fade ?? 0) > 0
  );
}

export function buildCanvasFilterString(filters?: CampaignImageFilters): string {
  if (!filters) return "none";
  const parts: string[] = [];

  const brightness = Math.max(0.1, 1 + (filters.brightness ?? 0));
  if (brightness !== 1) parts.push(`brightness(${brightness.toFixed(3)})`);

  const contrast = Math.max(0.1, 1 + (filters.contrast ?? 0) / 100);
  if (contrast !== 1) parts.push(`contrast(${contrast.toFixed(3)})`);

  const saturate = Math.max(0, 1 + (filters.saturation ?? 0));
  if (saturate !== 1) parts.push(`saturate(${saturate.toFixed(3)})`);

  if (filters.grayscale) parts.push("grayscale(1)");
  if (filters.sepia) parts.push("sepia(0.38)");

  const blur = Math.max(0, filters.blur ?? 0);
  if (blur > 0) parts.push(`blur(${blur.toFixed(1)}px)`);

  return parts.length > 0 ? parts.join(" ") : "none";
}

export function getFilterSignature(filters?: CampaignImageFilters): string {
  if (!filters || !hasActiveFilters(filters)) return "none";
  return JSON.stringify({
    b: filters.brightness ?? 0,
    c: filters.contrast ?? 0,
    s: filters.saturation ?? 0,
    w: filters.warmth ?? 0,
    bl: filters.blur ?? 0,
    f: filters.fade ?? 0,
    g: Boolean(filters.grayscale),
    sp: Boolean(filters.sepia),
  });
}

/**
 * Render a filtered copy of `img` onto an offscreen canvas using native
 * browser Canvas 2D filters + warmth/fade overlays. Never mutates `img`.
 */
export function renderFilteredImageCanvas(
  img: HTMLImageElement,
  filters?: CampaignImageFilters,
  maxEdge = 2048
): HTMLCanvasElement {
  const natW = Math.max(1, img.naturalWidth);
  const natH = Math.max(1, img.naturalHeight);
  const scale = Math.min(1, maxEdge / Math.max(natW, natH));
  const w = Math.max(1, Math.round(natW * scale));
  const h = Math.max(1, Math.round(natH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.filter = buildCanvasFilterString(filters);
  ctx.drawImage(img, 0, 0, w, h);
  ctx.filter = "none";

  const warmth = filters?.warmth ?? 0;
  if (Math.abs(warmth) > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = warmth > 0 ? "soft-light" : "soft-light";
    ctx.fillStyle =
      warmth > 0
        ? `rgba(255, 195, 120, ${Math.min(0.6, warmth * 0.65).toFixed(3)})`
        : `rgba(120, 175, 255, ${Math.min(0.6, Math.abs(warmth) * 0.65).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  const fade = filters?.fade ?? 0;
  if (fade > 0.01) {
    ctx.save();
    ctx.fillStyle = `rgba(245, 240, 232, ${Math.min(0.35, fade * 0.35).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  return canvas;
}
