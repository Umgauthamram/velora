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

export interface CampaignFormat {
  id: CampaignFormatId;
  label: string;
  width: number;
  height: number;
  aspectLabel: string;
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
  fill?: string;
  align?: "left" | "center" | "right";
  // Background / CTA / Shape
  backgroundColor?: string;
  gradientTo?: string;
  borderRadius?: number;
  // Image / Logo
  src?: string;
  // Shape
  shapeKind?: "rect" | "circle" | "pill";
}

export interface CampaignDocument {
  formatId: CampaignFormatId;
  width: number;
  height: number;
  layers: CampaignLayer[];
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
