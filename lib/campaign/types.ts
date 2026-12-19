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
  | "instagram-post"
  | "instagram-story"
  | "linkedin-banner"
  | "poster-a4"
  | "product-card";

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
    id: "instagram-post",
    label: "Instagram Post",
    width: 1080,
    height: 1080,
    aspectLabel: "1:1",
  },
  {
    id: "instagram-story",
    label: "Instagram Story",
    width: 1080,
    height: 1920,
    aspectLabel: "9:16",
  },
  {
    id: "linkedin-banner",
    label: "LinkedIn Banner",
    width: 1200,
    height: 628,
    aspectLabel: "1.91:1",
  },
  {
    id: "poster-a4",
    label: "Poster",
    width: 1240,
    height: 1754,
    aspectLabel: "A4",
  },
  {
    id: "product-card",
    label: "Product Card",
    width: 1200,
    height: 900,
    aspectLabel: "4:3",
  },
];
