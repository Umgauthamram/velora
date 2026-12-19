export type CampaignLayerType =
  | "background"
  | "source-image"
  | "brand-text"
  | "headline"
  | "supporting-text"
  | "cta"
  | "logo"
  | "shape"
  | "overlay";

export type CampaignFormatId =
  | "square"
  | "portrait"
  | "story"
  | "landscape"
  | "linkedin";

export type ImageFitMode = "fit" | "fill" | "original";

export interface CampaignFormat {
  id: CampaignFormatId;
  label: string;
  width: number;
  height: number;
  aspectLabel: string;
}

export interface CampaignImageFilters {
  preset?: string;
  brightness?: number; // -1 to 1, default 0
  contrast?: number; // -100 to 100, default 0
  saturation?: number; // -2 to 2, default 0
  warmth?: number; // -1 to 1, default 0
  blur?: number; // 0 to 20, default 0
  vignette?: number; // 0 to 1, default 0
  fade?: number; // 0 to 1, default 0
  grayscale?: boolean;
  sepia?: boolean;
}

export interface CampaignMaskStroke {
  points: number[]; // normalized 0..1 coordinates relative to frame [x0, y0, x1, y1, ...]
  radius: number; // normalized fraction of frame width
  mode: "keep" | "erase";
}

export interface CampaignLayer {
  id: string;
  type: CampaignLayerType;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  scaleX: number;
  scaleY: number;
  rotation: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
  // Text & CTA
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: "400" | "500" | "600" | "700";
  fontStyle?: "normal" | "italic";
  textTransform?: "none" | "uppercase" | "lowercase";
  letterSpacing?: number;
  lineHeight?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  shadowColor?: string;
  shadowBlur?: number;
  shadowOpacity?: number;
  shadowOffsetY?: number;
  align?: "left" | "center" | "right";
  // Background / CTA / Shape / Gradient Overlay
  backgroundColor?: string;
  gradientTo?: string;
  gradientDirection?: "vertical" | "horizontal" | "diagonal" | "bottom-scrim" | "top-scrim";
  borderRadius?: number;
  borderColor?: string;
  borderWidth?: number;
  // Image / Logo
  src?: string;
  fitMode?: ImageFitMode;
  naturalWidth?: number;
  naturalHeight?: number;
  imageZoom?: number; // >= 1, default 1
  focalX?: number; // 0..1, default 0.5
  focalY?: number; // 0..1, default 0.5
  flipX?: boolean;
  filters?: CampaignImageFilters;
  // Depth Text: renders a copy of the source image masked onto this layer above text
  isForegroundMask?: boolean;
  maskStrokes?: CampaignMaskStroke[];
  // Depth Text: when true, text sits behind user-painted subject mask
  behindSubject?: boolean;
  // Edit preservation metadata (Phase 74)
  userCreated?: boolean;
  userPositioned?: boolean;
  // Shape
  shapeKind?: "rect" | "circle" | "pill" | "line";
}

export type CampaignTemplateId =
  | "luxury-editorial"
  | "bold-typography"
  | "modern-magazine"
  | "minimal-product"
  | "cinematic-campaign"
  | "website-hero";

export interface CampaignDocument {
  formatId: CampaignFormatId;
  templateId?: CampaignTemplateId;
  width: number;
  height: number;
  layers: CampaignLayer[];
  /** Manual foreground subject mask strokes in normalized source-image space. */
  maskStrokes?: CampaignMaskStroke[];
}

export const DEFAULT_CAMPAIGN_FORMATS: CampaignFormat[] = [
  {
    id: "square",
    label: "Square",
    width: 1080,
    height: 1080,
    aspectLabel: "1:1",
  },
  {
    id: "portrait",
    label: "Portrait",
    width: 1080,
    height: 1350,
    aspectLabel: "4:5",
  },
  {
    id: "story",
    label: "Story",
    width: 1080,
    height: 1920,
    aspectLabel: "9:16",
  },
  {
    id: "landscape",
    label: "Landscape",
    width: 1920,
    height: 1080,
    aspectLabel: "16:9",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    width: 1200,
    height: 627,
    aspectLabel: "1.91:1",
  },
];
