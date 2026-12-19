import type { CampaignLayer } from "./types.ts";

export interface CampaignFontOption {
  id: string;
  label: string;
  value: string;
}

export const CAMPAIGN_FONT_OPTIONS: CampaignFontOption[] = [
  {
    id: "editorial-serif",
    label: "Editorial Serif",
    value: 'Georgia, "Times New Roman", serif',
  },
  {
    id: "luxury-serif",
    label: "Luxury Serif",
    value: '"Palatino Linotype", Palatino, Georgia, serif',
  },
  {
    id: "display-bold",
    label: "Display Bold",
    value: 'Impact, "Arial Black", sans-serif',
  },
  {
    id: "modern-sans",
    label: "Modern Sans",
    value: '"Trebuchet MS", "Segoe UI", sans-serif',
  },
  {
    id: "clean-sans",
    label: "Clean Sans",
    value: "Inter, system-ui, -apple-system, sans-serif",
  },
];

export interface TypographyPreset {
  id: string;
  label: string;
  patch: Partial<CampaignLayer>;
}

export const TYPOGRAPHY_PRESETS: TypographyPreset[] = [
  {
    id: "editorial-title",
    label: "Editorial Title",
    patch: {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: 54,
      fontWeight: "400",
      fontStyle: "italic",
      letterSpacing: 0,
      lineHeight: 1.12,
      textTransform: "none",
      strokeWidth: 0,
    },
  },
  {
    id: "luxury-brand",
    label: "Luxury Brand",
    patch: {
      fontFamily: '"Palatino Linotype", Palatino, Georgia, serif',
      fontSize: 96,
      fontWeight: "400",
      fontStyle: "normal",
      letterSpacing: 16,
      lineHeight: 1.05,
      textTransform: "uppercase",
      strokeWidth: 0,
    },
  },
  {
    id: "bold-launch",
    label: "Bold Launch",
    patch: {
      fontFamily: 'Impact, "Arial Black", sans-serif',
      fontSize: 108,
      fontWeight: "700",
      fontStyle: "normal",
      letterSpacing: -2,
      lineHeight: 0.94,
      textTransform: "uppercase",
      strokeWidth: 0,
    },
  },
  {
    id: "minimal-caption",
    label: "Minimal Caption",
    patch: {
      fontFamily: "Inter, system-ui, -apple-system, sans-serif",
      fontSize: 16,
      fontWeight: "500",
      fontStyle: "normal",
      letterSpacing: 4,
      lineHeight: 1.3,
      textTransform: "uppercase",
      strokeWidth: 0,
    },
  },
  {
    id: "supporting-copy",
    label: "Supporting Copy",
    patch: {
      fontFamily: "Inter, system-ui, -apple-system, sans-serif",
      fontSize: 22,
      fontWeight: "400",
      fontStyle: "normal",
      letterSpacing: 0.5,
      lineHeight: 1.35,
      textTransform: "none",
      strokeWidth: 0,
    },
  },
];
