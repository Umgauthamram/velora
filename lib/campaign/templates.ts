import type {
  CampaignDocument,
  CampaignFormat,
  CampaignLayer,
  CampaignTemplateId,
} from "./types.ts";

export type { CampaignTemplateId };

export interface CampaignTemplateMeta {
  id: CampaignTemplateId;
  name: string;
  subtitle: string;
  accentSwatch: string;
  bgSwatch: string;
  textSwatch: string;
  layoutKind: "full-bleed" | "asymmetric" | "masthead" | "neutral" | "cinematic" | "split";
}

export const CAMPAIGN_TEMPLATES: CampaignTemplateMeta[] = [
  {
    id: "luxury-editorial",
    name: "Luxury Editorial",
    subtitle: "Full-bleed image, warm ivory serif, understated CTA",
    accentSwatch: "#d6c7b2",
    bgSwatch: "#1c1917",
    textSwatch: "#f5f0e8",
    layoutKind: "full-bleed",
  },
  {
    id: "bold-typography",
    name: "Bold Typography",
    subtitle: "Oversized display type, asymmetric framing, sharp accent",
    accentSwatch: "#e11d48",
    bgSwatch: "#09090b",
    textSwatch: "#ffffff",
    layoutKind: "asymmetric",
  },
  {
    id: "modern-magazine",
    name: "Modern Magazine",
    subtitle: "Editorial masthead, dramatic scale, editable issue tag",
    accentSwatch: "#a8a29e",
    bgSwatch: "#fafaf9",
    textSwatch: "#18181b",
    layoutKind: "masthead",
  },
  {
    id: "minimal-product",
    name: "Minimal Product",
    subtitle: "Warm stone backdrop, calm spacing, clear hierarchy",
    accentSwatch: "#78716c",
    bgSwatch: "#f4f1ec",
    textSwatch: "#1c1917",
    layoutKind: "neutral",
  },
  {
    id: "cinematic-campaign",
    name: "Cinematic Campaign",
    subtitle: "Dark full-bleed film mood, soft scrims, champagne type",
    accentSwatch: "#e7d8c1",
    bgSwatch: "#0b0b0c",
    textSwatch: "#f3eadb",
    layoutKind: "cinematic",
  },
  {
    id: "website-hero",
    name: "Website Hero",
    subtitle: "Balanced split copy and product for wide & social banners",
    accentSwatch: "#27272a",
    bgSwatch: "#f8f7f4",
    textSwatch: "#18181b",
    layoutKind: "split",
  },
];

function getExistingLayer(
  doc: CampaignDocument | undefined,
  type: CampaignLayer["type"]
): CampaignLayer | undefined {
  return doc?.layers.find((l) => l.type === type);
}

function getSourceImageMeta(existingDoc: CampaignDocument | undefined, sourceUrl: string) {
  const srcLayer = getExistingLayer(existingDoc, "source-image");
  return {
    src: srcLayer?.src || sourceUrl,
    naturalWidth: srcLayer?.naturalWidth,
    naturalHeight: srcLayer?.naturalHeight,
    imageZoom: srcLayer?.imageZoom ?? 1,
    focalX: srcLayer?.focalX ?? 0.5,
    focalY: srcLayer?.focalY ?? 0.5,
    flipX: srcLayer?.flipX ?? false,
    filters: srcLayer?.filters,
  };
}

function getPreservedLogoAndMaskLayers(existingDoc: CampaignDocument | undefined): CampaignLayer[] {
  if (!existingDoc) return [];
  return existingDoc.layers.filter((l) => l.type === "logo");
}

function getSafeInsets(format: CampaignFormat) {
  const isStory = format.id === "story";
  const isWide = format.width > format.height;
  return {
    isStory,
    isWide,
    padX: isWide ? Math.round(format.width * 0.06) : Math.round(format.width * 0.075),
    top: isStory ? 220 : Math.round(format.height * 0.07),
    bottom: isStory ? 240 : Math.round(format.height * 0.075),
  };
}

export function buildTemplateDocument(
  templateId: CampaignTemplateId,
  format: CampaignFormat,
  sourceUrl: string,
  existingDoc?: CampaignDocument
): CampaignDocument {
  const { width, height } = format;
  const { isWide, padX, top, bottom } = getSafeInsets(format);
  const contentW = width - padX * 2;

  const brandText = getExistingLayer(existingDoc, "brand-text")?.text ?? "BRAND NAME";
  const headlineText =
    getExistingLayer(existingDoc, "headline")?.text ??
    (templateId === "bold-typography"
      ? "BOLD BY DESIGN."
      : templateId === "cinematic-campaign"
        ? "In Focus."
        : "Your headline here.");
  const supportText =
    getExistingLayer(existingDoc, "supporting-text")?.text ??
    (templateId === "bold-typography"
      ? "Made for what comes next."
      : "Add a short supporting line for your campaign.");
  const ctaText =
    getExistingLayer(existingDoc, "cta")?.text ??
    (templateId === "luxury-editorial" ? "DISCOVER MORE" : "EXPLORE");

  const imgMeta = getSourceImageMeta(existingDoc, sourceUrl);
  const preservedLogos = getPreservedLogoAndMaskLayers(existingDoc);
  const existingMaskStrokes = existingDoc?.maskStrokes ?? [];

  const attachDepthMask = (layers: CampaignLayer[], srcLayer: CampaignLayer): CampaignLayer[] => {
    void srcLayer;
    const customLayers = (existingDoc?.layers ?? []).filter(
      (l) => l.userCreated && l.type !== "logo"
    );
    const scaleX = existingDoc ? width / existingDoc.width : 1;
    const scaleY = existingDoc ? height / existingDoc.height : 1;
    const uniform = Math.min(scaleX, scaleY);

    const preservedCustom = customLayers.map((l) => {
      const nextW = Math.min(width, Math.max(20, Math.round(l.width * scaleX)));
      const nextH = Math.min(height, Math.max(20, Math.round(l.height * scaleY)));
      const nextX = Math.max(0, Math.min(width - nextW, Math.round(l.x * scaleX)));
      const nextY = Math.max(0, Math.min(height - nextH, Math.round(l.y * scaleY)));
      return {
        ...l,
        x: nextX,
        y: nextY,
        width: l.type === "shape" && l.shapeKind === "circle" ? Math.max(20, Math.round(l.width * uniform)) : nextW,
        height: l.type === "shape" && l.shapeKind === "circle" ? Math.max(20, Math.round(l.height * uniform)) : nextH,
      };
    });

    // Preserve locked, visible, behindSubject, opacity, rotation on matching standard layers
    const mergedStandard = layers.map((next) => {
      const prev = existingDoc?.layers.find((p) => p.id === next.id);
      if (!prev) return next;
      return {
        ...next,
        locked: prev.locked,
        visible: prev.visible,
        opacity: prev.opacity,
        rotation: prev.rotation,
        behindSubject: prev.behindSubject ?? next.behindSubject,
      };
    });

    return [...mergedStandard, ...preservedLogos, ...preservedCustom];
  };

  // Template A — Luxury Editorial (Primary default!)
  if (templateId === "luxury-editorial") {
    const srcLayer: CampaignLayer = {
      id: "source-1",
      type: "source-image",
      name: "Campaign Photograph",
      x: 0,
      y: 0,
      width,
      height,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      fitMode: "fill",
      ...imgMeta,
    };

    const brandSize = isWide
      ? Math.round(height * 0.14)
      : Math.round(width * 0.135);
    const headlineSize = isWide
      ? Math.round(height * 0.056)
      : Math.round(width * 0.048);

    const layers: CampaignLayer[] = [
      {
        id: "bg-1",
        type: "background",
        name: "Backdrop",
        x: 0,
        y: 0,
        width,
        height,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        backgroundColor: "#1c1917",
      },
      srcLayer,
      {
        id: "overlay-top",
        type: "overlay",
        name: "Top Scrim",
        x: 0,
        y: 0,
        width,
        height: Math.round(height * 0.36),
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0.55,
        visible: true,
        locked: false,
        backgroundColor: "#0c0a09",
        gradientTo: "rgba(12,10,9,0)",
        gradientDirection: "top-scrim",
      },
      {
        id: "overlay-bottom",
        type: "overlay",
        name: "Bottom Scrim",
        x: 0,
        y: Math.round(height * 0.52),
        width,
        height: Math.round(height * 0.48),
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0.72,
        visible: true,
        locked: false,
        backgroundColor: "rgba(12,10,9,0)",
        gradientTo: "#0c0a09",
        gradientDirection: "bottom-scrim",
      },
      {
        id: "brand-1",
        type: "brand-text",
        name: "Brand Masthead",
        x: padX,
        y: top,
        width: contentW,
        height: Math.round(brandSize * 1.15),
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0.94,
        visible: true,
        locked: false,
        text: brandText,
        fontFamily: "Georgia, serif",
        fontSize: brandSize,
        fontWeight: "400",
        letterSpacing: Math.round(brandSize * 0.16),
        textTransform: "uppercase",
        fill: "#f5f0e8",
        align: "center",
        behindSubject: true,
      },
      {
        id: "divider-1",
        type: "shape",
        name: "Editorial Rule",
        x: Math.round((width - 88) / 2),
        y: height - bottom - Math.round(headlineSize * 3.1),
        width: 88,
        height: 2,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0.65,
        visible: true,
        locked: false,
        shapeKind: "line",
        backgroundColor: "#d6c7b2",
      },
      {
        id: "headline-1",
        type: "headline",
        name: "Headline",
        x: padX,
        y: height - bottom - Math.round(headlineSize * 2.95),
        width: contentW,
        height: Math.round(headlineSize * 2.1),
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: headlineText,
        fontFamily: "Georgia, serif",
        fontSize: headlineSize,
        fontStyle: "italic",
        fontWeight: "400",
        fill: "#faf8f4",
        align: "center",
        shadowColor: "#000000",
        shadowBlur: 12,
        shadowOpacity: 0.35,
      },
      {
        id: "support-1",
        type: "supporting-text",
        name: "Supporting Line",
        x: padX,
        y: height - bottom - Math.round(headlineSize * 1.15),
        width: contentW,
        height: 44,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0.82,
        visible: true,
        locked: false,
        text: supportText,
        fontFamily: "Inter, sans-serif",
        fontSize: isWide ? 20 : 22,
        fontWeight: "400",
        letterSpacing: 1.5,
        fill: "#e7e0d5",
        align: "center",
      },
      {
        id: "cta-1",
        type: "cta",
        name: "Footer Link",
        x: Math.round((width - 260) / 2),
        y: height - bottom - 8,
        width: 260,
        height: 42,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0.9,
        visible: true,
        locked: false,
        text: ctaText,
        fontFamily: "Inter, sans-serif",
        fontSize: 16,
        fontWeight: "500",
        letterSpacing: 4,
        textTransform: "uppercase",
        fill: "#f5f0e8",
        backgroundColor: "transparent",
        borderColor: "rgba(245,240,232,0.5)",
        borderWidth: 1,
        borderRadius: 0,
        align: "center",
      },
    ];

    return {
      formatId: format.id,
      templateId,
      width,
      height,
      layers: attachDepthMask(layers, srcLayer),
      maskStrokes: existingMaskStrokes,
    };
  }

  // Template B — Bold Typography
  if (templateId === "bold-typography") {
    const srcW = isWide ? Math.round(width * 0.56) : width;
    const srcH = isWide ? height : Math.round(height * 0.62);
    const srcX = isWide ? width - srcW : 0;
    const srcY = isWide ? 0 : height - srcH;
    const srcLayer: CampaignLayer = {
      id: "source-1",
      type: "source-image",
      name: "Campaign Photograph",
      x: srcX,
      y: srcY,
      width: srcW,
      height: srcH,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      fitMode: "fill",
      ...imgMeta,
    };

    const headlineSize = isWide
      ? Math.round(height * 0.145)
      : Math.round(width * 0.115);

    const layers: CampaignLayer[] = [
      {
        id: "bg-1",
        type: "background",
        name: "Backdrop",
        x: 0,
        y: 0,
        width,
        height,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        backgroundColor: "#09090b",
      },
      srcLayer,
      {
        id: "accent-bar",
        type: "shape",
        name: "Accent Bar",
        x: padX,
        y: top,
        width: 56,
        height: 8,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        shapeKind: "rect",
        backgroundColor: "#e11d48",
        borderRadius: 0,
      },
      {
        id: "brand-1",
        type: "brand-text",
        name: "Brand Identifier",
        x: padX,
        y: top + 22,
        width: 360,
        height: 36,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0.9,
        visible: true,
        locked: false,
        text: brandText,
        fontFamily: "Inter, sans-serif",
        fontSize: 20,
        fontWeight: "700",
        letterSpacing: 5,
        textTransform: "uppercase",
        fill: "#f4f4f5",
        align: "left",
      },
      {
        id: "headline-1",
        type: "headline",
        name: "Display Headline",
        x: padX,
        y: isWide ? Math.round(height * 0.25) : top + 76,
        width: isWide ? Math.round(width * 0.52) : contentW,
        height: Math.round(headlineSize * 2.2),
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: headlineText,
        fontFamily: "Inter, sans-serif",
        fontSize: headlineSize,
        fontWeight: "700",
        lineHeight: 0.95,
        letterSpacing: -3,
        textTransform: "uppercase",
        fill: "#ffffff",
        align: "left",
        shadowColor: "#000000",
        shadowBlur: 18,
        shadowOpacity: 0.4,
      },
      {
        id: "support-1",
        type: "supporting-text",
        name: "Supporting Copy",
        x: padX,
        y: isWide ? height - bottom - 80 : top + 76 + Math.round(headlineSize * 2.05),
        width: isWide ? Math.round(width * 0.4) : contentW,
        height: 48,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0.85,
        visible: true,
        locked: false,
        text: supportText,
        fontFamily: "Inter, sans-serif",
        fontSize: 22,
        fontWeight: "500",
        fill: "#e4e4e7",
        align: "left",
      },
    ];

    return {
      formatId: format.id,
      templateId,
      width,
      height,
      layers: attachDepthMask(layers, srcLayer),
      maskStrokes: existingMaskStrokes,
    };
  }

  // Template C — Modern Magazine
  if (templateId === "modern-magazine") {
    const srcMargin = padX;
    const mastheadSize = isWide
      ? Math.round(height * 0.14)
      : Math.round(width * 0.14);
    const srcY = top + Math.round(mastheadSize * 1.15);
    const srcH = Math.max(220, height - srcY - bottom - 120);
    const srcLayer: CampaignLayer = {
      id: "source-1",
      type: "source-image",
      name: "Cover Photograph",
      x: srcMargin,
      y: srcY,
      width: contentW,
      height: srcH,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      fitMode: "fill",
      ...imgMeta,
    };

    const layers: CampaignLayer[] = [
      {
        id: "bg-1",
        type: "background",
        name: "Paper Backdrop",
        x: 0,
        y: 0,
        width,
        height,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        backgroundColor: "#fafaf9",
      },
      {
        id: "brand-1",
        type: "brand-text",
        name: "Magazine Masthead",
        x: padX,
        y: top - 10,
        width: contentW,
        height: Math.round(mastheadSize * 1.05),
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: brandText,
        fontFamily: "Georgia, serif",
        fontSize: mastheadSize,
        fontWeight: "700",
        letterSpacing: 8,
        textTransform: "uppercase",
        fill: "#18181b",
        align: "center",
      },
      srcLayer,
      {
        id: "headline-1",
        type: "headline",
        name: "Cover Line",
        x: padX,
        y: height - bottom - 92,
        width: contentW,
        height: 58,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: headlineText,
        fontFamily: "Georgia, serif",
        fontSize: isWide ? 36 : 42,
        fontWeight: "400",
        fill: "#18181b",
        align: "left",
      },
      {
        id: "support-1",
        type: "supporting-text",
        name: "Issue Caption",
        x: padX,
        y: height - bottom - 34,
        width: contentW,
        height: 36,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0.72,
        visible: true,
        locked: false,
        text: supportText,
        fontFamily: "Inter, sans-serif",
        fontSize: 18,
        fontWeight: "500",
        letterSpacing: 2,
        textTransform: "uppercase",
        fill: "#57534e",
        align: "left",
      },
    ];

    return {
      formatId: format.id,
      templateId,
      width,
      height,
      layers: attachDepthMask(layers, srcLayer),
      maskStrokes: existingMaskStrokes,
    };
  }

  // Template D — Minimal Product
  if (templateId === "minimal-product") {
    const imgW = isWide ? Math.round(width * 0.44) : Math.round(width * 0.74);
    const imgH = isWide ? Math.round(height * 0.72) : Math.round(height * 0.56);
    const imgX = isWide ? Math.round(width * 0.08) : Math.round((width - imgW) / 2);
    const imgY = isWide ? Math.round((height - imgH) / 2) : top + 58;
    const textX = isWide ? imgX + imgW + 64 : padX;
    const textW = isWide ? width - textX - padX : contentW;
    const textY = isWide ? Math.round(height * 0.32) : imgY + imgH + 40;

    const srcLayer: CampaignLayer = {
      id: "source-1",
      type: "source-image",
      name: "Product Photograph",
      x: imgX,
      y: imgY,
      width: imgW,
      height: imgH,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      fitMode: "fit",
      ...imgMeta,
    };

    const layers: CampaignLayer[] = [
      {
        id: "bg-1",
        type: "background",
        name: "Stone Backdrop",
        x: 0,
        y: 0,
        width,
        height,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        backgroundColor: "#f4f1ec",
      },
      srcLayer,
      {
        id: "brand-1",
        type: "brand-text",
        name: "Brand Name",
        x: isWide ? textX : padX,
        y: isWide ? textY - 46 : top,
        width: isWide ? textW : contentW,
        height: 32,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0.65,
        visible: true,
        locked: false,
        text: brandText,
        fontFamily: "Inter, sans-serif",
        fontSize: 16,
        fontWeight: "600",
        letterSpacing: 6,
        textTransform: "uppercase",
        fill: "#292524",
        align: isWide ? "left" : "center",
      },
      {
        id: "headline-1",
        type: "headline",
        name: "Headline",
        x: textX,
        y: textY,
        width: textW,
        height: 88,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: headlineText,
        fontFamily: "Georgia, serif",
        fontSize: isWide ? 44 : 42,
        fontWeight: "400",
        fill: "#1c1917",
        align: isWide ? "left" : "center",
      },
      {
        id: "support-1",
        type: "supporting-text",
        name: "Supporting Copy",
        x: textX,
        y: textY + 76,
        width: textW,
        height: 52,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0.72,
        visible: true,
        locked: false,
        text: supportText,
        fontFamily: "Inter, sans-serif",
        fontSize: 20,
        fontWeight: "400",
        fill: "#57534e",
        align: isWide ? "left" : "center",
      },
    ];

    return {
      formatId: format.id,
      templateId,
      width,
      height,
      layers: attachDepthMask(layers, srcLayer),
      maskStrokes: existingMaskStrokes,
    };
  }

  // Template E — Cinematic Campaign
  if (templateId === "cinematic-campaign") {
    const srcLayer: CampaignLayer = {
      id: "source-1",
      type: "source-image",
      name: "Campaign Photograph",
      x: 0,
      y: 0,
      width,
      height,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      opacity: 0.92,
      visible: true,
      locked: false,
      fitMode: "fill",
      ...imgMeta,
      filters: imgMeta.filters ?? {
        preset: "Moody Editorial",
        contrast: 12,
        saturation: -0.25,
        vignette: 0.45,
      },
    };

    const layers: CampaignLayer[] = [
      {
        id: "bg-1",
        type: "background",
        name: "Film Backdrop",
        x: 0,
        y: 0,
        width,
        height,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        backgroundColor: "#0b0b0c",
      },
      srcLayer,
      {
        id: "overlay-scrim",
        type: "overlay",
        name: "Bottom Scrim",
        x: 0,
        y: Math.round(height * 0.45),
        width,
        height: Math.round(height * 0.55),
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0.8,
        visible: true,
        locked: false,
        backgroundColor: "rgba(11,11,12,0)",
        gradientTo: "#0b0b0c",
        gradientDirection: "bottom-scrim",
      },
      {
        id: "brand-1",
        type: "brand-text",
        name: "Credit Line",
        x: padX,
        y: top,
        width: contentW,
        height: 32,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0.78,
        visible: true,
        locked: false,
        text: brandText,
        fontFamily: "Inter, sans-serif",
        fontSize: 16,
        fontWeight: "500",
        letterSpacing: 10,
        textTransform: "uppercase",
        fill: "#e7d8c1",
        align: "center",
      },
      {
        id: "headline-1",
        type: "headline",
        name: "Cinematic Title",
        x: padX,
        y: height - bottom - 128,
        width: contentW,
        height: 82,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: headlineText,
        fontFamily: "Georgia, serif",
        fontSize: isWide ? 64 : 62,
        fontWeight: "400",
        letterSpacing: 2,
        fill: "#f3eadb",
        align: "center",
      },
      {
        id: "support-1",
        type: "supporting-text",
        name: "Tagline",
        x: padX,
        y: height - bottom - 40,
        width: contentW,
        height: 38,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0.75,
        visible: true,
        locked: false,
        text: supportText,
        fontFamily: "Inter, sans-serif",
        fontSize: 18,
        fontWeight: "400",
        letterSpacing: 3,
        fill: "#d6c7b2",
        align: "center",
      },
    ];

    return {
      formatId: format.id,
      templateId,
      width,
      height,
      layers: attachDepthMask(layers, srcLayer),
      maskStrokes: existingMaskStrokes,
    };
  }

  // Template F — Website Hero
  const heroSplit = isWide;
  const srcLayer: CampaignLayer = {
    id: "source-1",
    type: "source-image",
    name: "Hero Photograph",
    x: heroSplit ? Math.round(width * 0.5) : 0,
    y: heroSplit ? 0 : Math.round(height * 0.42),
    width: heroSplit ? Math.round(width * 0.5) : width,
    height: heroSplit ? height : Math.round(height * 0.58),
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    fitMode: "fill",
    ...imgMeta,
  };

  const heroCopyW = heroSplit ? Math.round(width * 0.39) : contentW;
  const heroCopyY = heroSplit ? Math.round(height * 0.28) : top + 40;

  const layers: CampaignLayer[] = [
    {
      id: "bg-1",
      type: "background",
      name: "Backdrop",
      x: 0,
      y: 0,
      width,
      height,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      backgroundColor: "#f8f7f4",
    },
    srcLayer,
    {
      id: "brand-1",
      type: "brand-text",
      name: "Brand Name",
      x: padX,
      y: heroCopyY - 46,
      width: heroCopyW,
      height: 30,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      opacity: 0.72,
      visible: true,
      locked: false,
      text: brandText,
      fontFamily: "Inter, sans-serif",
      fontSize: 15,
      fontWeight: "600",
      letterSpacing: 5,
      textTransform: "uppercase",
      fill: "#18181b",
      align: "left",
    },
    {
      id: "headline-1",
      type: "headline",
      name: "Hero Headline",
      x: padX,
      y: heroCopyY,
      width: heroCopyW,
      height: 112,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      text: headlineText,
      fontFamily: "Georgia, serif",
      fontSize: heroSplit ? 52 : 46,
      fontWeight: "400",
      lineHeight: 1.08,
      fill: "#18181b",
      align: "left",
    },
    {
      id: "support-1",
      type: "supporting-text",
      name: "Supporting Copy",
      x: padX,
      y: heroCopyY + 124,
      width: heroCopyW,
      height: 54,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      opacity: 0.72,
      visible: true,
      locked: false,
      text: supportText,
      fontFamily: "Inter, sans-serif",
      fontSize: 20,
      fontWeight: "400",
      fill: "#52525b",
      align: "left",
    },
    {
      id: "cta-1",
      type: "cta",
      name: "Action",
      x: padX,
      y: heroCopyY + 200,
      width: 220,
      height: 52,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      text: ctaText,
      fontFamily: "Inter, sans-serif",
      fontSize: 16,
      fontWeight: "600",
      letterSpacing: 2,
      textTransform: "uppercase",
      fill: "#f8f7f4",
      backgroundColor: "#18181b",
      borderRadius: 2,
      align: "center",
    },
  ];

  return {
    formatId: format.id,
    templateId,
    width,
    height,
    layers: attachDepthMask(layers, srcLayer),
  };
}

/**
 * Format-specific layout adaptation (Phase 60):
 * Re-runs the active template's format-aware anchors while preserving user copy,
 * image focal point/zoom/flip/filters, logo layers, and foreground mask strokes.
 */
export function reflowDocumentToFormat(
  doc: CampaignDocument,
  targetFormat: CampaignFormat
): CampaignDocument {
  const srcUrl =
    doc.layers.find((l) => l.type === "source-image")?.src ?? "";
  const templateId: CampaignTemplateId = doc.templateId ?? "luxury-editorial";
  const nextDoc = buildTemplateDocument(templateId, targetFormat, srcUrl, doc);

  // Preserve normalized placement for manually repositioned standard layers.
  const scaleX = targetFormat.width / doc.width;
  const scaleY = targetFormat.height / doc.height;
  return {
    ...nextDoc,
    layers: nextDoc.layers.map((layer) => {
      const prev = doc.layers.find((p) => p.id === layer.id);
      if (!prev || prev.userCreated || !prev.userPositioned || prev.type === "background") {
        return layer;
      }
      const nextX = Math.max(
        0,
        Math.min(targetFormat.width - Math.min(layer.width, targetFormat.width), Math.round(prev.x * scaleX))
      );
      const nextY = Math.max(
        0,
        Math.min(targetFormat.height - Math.min(layer.height, targetFormat.height), Math.round(prev.y * scaleY))
      );
      return {
        ...layer,
        x: nextX,
        y: nextY,
        userPositioned: true,
      };
    }),
  };
}
