import type {
  CampaignDocument,
  CampaignFormat,
  CampaignLayer,
} from "./types.ts";

export type CampaignTemplateId =
  | "minimal-luxury"
  | "editorial"
  | "bold-launch";

export interface CampaignTemplateMeta {
  id: CampaignTemplateId;
  name: string;
  subtitle: string;
}

export const CAMPAIGN_TEMPLATES: CampaignTemplateMeta[] = [
  {
    id: "minimal-luxury",
    name: "Minimal Luxury",
    subtitle: "Warm neutral backdrop, refined serif-like hierarchy",
  },
  {
    id: "editorial",
    name: "Editorial",
    subtitle: "Asymmetrical layout, offset product, subtle colour block",
  },
  {
    id: "bold-launch",
    name: "Bold Launch",
    subtitle: "High-contrast headline, crisp CTA, geometric accent",
  },
];

function findLayerText(
  doc: CampaignDocument | undefined,
  type: CampaignLayer["type"],
  fallback: string
): string {
  return doc?.layers.find((l) => l.type === type)?.text ?? fallback;
}

export function buildTemplateDocument(
  templateId: CampaignTemplateId,
  format: CampaignFormat,
  sourceUrl: string,
  existingDoc?: CampaignDocument
): CampaignDocument {
  const { width, height } = format;
  const isWide = width > height;
  const isStory = format.id === "story";
  const topSafe = isStory ? 220 : Math.round(height * 0.06);
  const bottomSafe = isStory ? 240 : Math.round(height * 0.07);

  const brandText = findLayerText(existingDoc, "brand-text", "VELORA STUDIO");
  const headlineText = findLayerText(
    existingDoc,
    "headline",
    templateId === "bold-launch"
      ? "INTRODUCING THE NEW STANDARD."
      : "Crafted for modern campaigns."
  );
  const supportText = findLayerText(
    existingDoc,
    "supporting-text",
    "Turn one product shot into a ready-to-publish story."
  );
  const ctaText = findLayerText(existingDoc, "cta", "Shop now");

  if (templateId === "minimal-luxury") {
    const imgSize = isWide
      ? Math.round(height * 0.72)
      : Math.round(width * 0.64);
    const imgX = isWide
      ? Math.round(width * 0.07)
      : Math.round((width - imgSize) / 2);
    const imgY = isWide
      ? Math.round((height - imgSize) / 2)
      : topSafe + 56;
    const textX = isWide ? imgX + imgSize + 48 : Math.round(width * 0.1);
    const textW = isWide
      ? width - textX - 48
      : Math.round(width * 0.8);
    const textY = isWide
      ? Math.round(height * 0.25)
      : imgY + imgSize + 36;

    return {
      formatId: format.id,
      width,
      height,
      layers: [
        {
          id: "bg-1",
          type: "background",
          name: "Background",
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
          backgroundColor: "#f5f1ea",
          gradientTo: "#e8e0d4",
        },
        {
          id: "source-1",
          type: "source-image",
          name: "Product Image",
          x: imgX,
          y: imgY,
          width: imgSize,
          height: imgSize,
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          src: sourceUrl,
          borderRadius: 12,
        },
        {
          id: "brand-1",
          type: "brand-text",
          name: "Brand Name",
          x: textX,
          y: isWide ? textY - 48 : topSafe,
          width: textW,
          height: 36,
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          opacity: 0.75,
          visible: true,
          locked: false,
          text: brandText,
          fontFamily: "Georgia, serif",
          fontSize: 18,
          fontWeight: "600",
          fill: "#1c1917",
          align: isWide ? "left" : "center",
        },
        {
          id: "headline-1",
          type: "headline",
          name: "Headline",
          x: textX,
          y: textY,
          width: textW,
          height: 92,
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          text: headlineText,
          fontFamily: "Georgia, serif",
          fontSize: isWide ? 42 : 44,
          fontWeight: "600",
          fill: "#1c1917",
          align: isWide ? "left" : "center",
        },
        {
          id: "support-1",
          type: "supporting-text",
          name: "Supporting Text",
          x: textX,
          y: textY + 96,
          width: textW,
          height: 56,
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          opacity: 0.8,
          visible: true,
          locked: false,
          text: supportText,
          fontFamily: "Inter, sans-serif",
          fontSize: 21,
          fontWeight: "400",
          fill: "#44403c",
          align: isWide ? "left" : "center",
        },
        {
          id: "cta-1",
          type: "cta",
          name: "CTA Button",
          x: isWide ? textX : Math.round((width - 240) / 2),
          y: Math.min(height - bottomSafe - 54, textY + 172),
          width: 240,
          height: 54,
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          text: ctaText,
          fontFamily: "Inter, sans-serif",
          fontSize: 20,
          fontWeight: "500",
          fill: "#f5f1ea",
          backgroundColor: "#1c1917",
          borderRadius: 4,
          align: "center",
        },
      ],
    };
  }

  if (templateId === "editorial") {
    const imgW = isWide ? Math.round(width * 0.42) : Math.round(width * 0.62);
    const imgH = isWide ? Math.round(height * 0.78) : Math.round(height * 0.48);
    const imgX = isWide ? Math.round(width * 0.52) : Math.round(width * 0.32);
    const imgY = isWide ? Math.round(height * 0.11) : topSafe + 120;

    return {
      formatId: format.id,
      width,
      height,
      layers: [
        {
          id: "bg-1",
          type: "background",
          name: "Background",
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
          backgroundColor: "#111827",
          gradientTo: "#1f2937",
        },
        {
          id: "shape-1",
          type: "shape",
          name: "Editorial Block",
          x: 0,
          y: 0,
          width: isWide ? Math.round(width * 0.46) : Math.round(width * 0.48),
          height,
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          opacity: 0.9,
          visible: true,
          locked: false,
          shapeKind: "rect",
          backgroundColor: "#0f766e",
          borderRadius: 0,
        },
        {
          id: "source-1",
          type: "source-image",
          name: "Product Image",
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
          src: sourceUrl,
          borderRadius: 8,
        },
        {
          id: "brand-1",
          type: "brand-text",
          name: "Brand Name",
          x: 56,
          y: topSafe,
          width: Math.round(width * 0.4),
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
          fontWeight: "600",
          fill: "#f8fafc",
          align: "left",
        },
        {
          id: "headline-1",
          type: "headline",
          name: "Headline",
          x: 56,
          y: isWide ? Math.round(height * 0.28) : height - bottomSafe - 240,
          width: isWide ? Math.round(width * 0.38) : Math.round(width * 0.82),
          height: 110,
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          text: headlineText,
          fontFamily: "Inter, sans-serif",
          fontSize: 48,
          fontWeight: "700",
          fill: "#ffffff",
          align: "left",
        },
        {
          id: "support-1",
          type: "supporting-text",
          name: "Supporting Text",
          x: 56,
          y: isWide ? Math.round(height * 0.56) : height - bottomSafe - 120,
          width: isWide ? Math.round(width * 0.38) : Math.round(width * 0.82),
          height: 56,
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          opacity: 0.85,
          visible: true,
          locked: false,
          text: supportText,
          fontFamily: "Inter, sans-serif",
          fontSize: 22,
          fontWeight: "400",
          fill: "#e2e8f0",
          align: "left",
        },
        {
          id: "cta-1",
          type: "cta",
          name: "CTA Button",
          x: 56,
          y: height - bottomSafe - 54,
          width: 240,
          height: 54,
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          text: ctaText,
          fontFamily: "Inter, sans-serif",
          fontSize: 20,
          fontWeight: "600",
          fill: "#0f172a",
          backgroundColor: "#ffffff",
          borderRadius: 999,
          align: "center",
        },
      ],
    };
  }

  // Bold Launch
  const imgSize = isWide
    ? Math.round(height * 0.68)
    : Math.round(width * 0.62);
  return {
    formatId: format.id,
    width,
    height,
    layers: [
      {
        id: "bg-1",
        type: "background",
        name: "Background",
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
        backgroundColor: "#090d16",
        gradientTo: "#132a2e",
      },
      {
        id: "shape-1",
        type: "shape",
        name: "Accent Circle",
        x: Math.round(width * 0.65),
        y: Math.round(height * 0.12),
        width: 260,
        height: 260,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0.22,
        visible: true,
        locked: false,
        shapeKind: "circle",
        backgroundColor: "#14b8a6",
      },
      {
        id: "source-1",
        type: "source-image",
        name: "Product Image",
        x: isWide ? Math.round(width * 0.56) : Math.round((width - imgSize) / 2),
        y: isWide ? Math.round((height - imgSize) / 2) : topSafe + 48,
        width: imgSize,
        height: imgSize,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        src: sourceUrl,
        borderRadius: 16,
      },
      {
        id: "brand-1",
        type: "brand-text",
        name: "Brand Name",
        x: 64,
        y: topSafe,
        width: Math.round(width * 0.8),
        height: 36,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0.95,
        visible: true,
        locked: false,
        text: brandText,
        fontFamily: "Inter, sans-serif",
        fontSize: 22,
        fontWeight: "700",
        fill: "#2dd4bf",
        align: isWide ? "left" : "center",
      },
      {
        id: "headline-1",
        type: "headline",
        name: "Headline",
        x: 64,
        y: isWide ? Math.round(height * 0.26) : topSafe + imgSize + 72,
        width: isWide ? Math.round(width * 0.44) : width - 128,
        height: 110,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: headlineText,
        fontFamily: "Inter, sans-serif",
        fontSize: 50,
        fontWeight: "700",
        fill: "#ffffff",
        align: isWide ? "left" : "center",
      },
      {
        id: "support-1",
        type: "supporting-text",
        name: "Supporting Text",
        x: 64,
        y: isWide ? Math.round(height * 0.54) : topSafe + imgSize + 190,
        width: isWide ? Math.round(width * 0.44) : width - 128,
        height: 54,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 0.85,
        visible: true,
        locked: false,
        text: supportText,
        fontFamily: "Inter, sans-serif",
        fontSize: 22,
        fontWeight: "400",
        fill: "#cbd5e1",
        align: isWide ? "left" : "center",
      },
      {
        id: "cta-1",
        type: "cta",
        name: "CTA Button",
        x: isWide ? 64 : Math.round((width - 260) / 2),
        y: height - bottomSafe - 58,
        width: 260,
        height: 58,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: ctaText,
        fontFamily: "Inter, sans-serif",
        fontSize: 22,
        fontWeight: "700",
        fill: "#042f2e",
        backgroundColor: "#14b8a6",
        borderRadius: 12,
        align: "center",
      },
    ],
  };
}

export function reflowDocumentToFormat(
  doc: CampaignDocument,
  targetFormat: CampaignFormat
): CampaignDocument {
  const scaleX = targetFormat.width / doc.width;
  const scaleY = targetFormat.height / doc.height;
  const uniformScale = Math.min(scaleX, scaleY);

  const layers: CampaignLayer[] = doc.layers.map((layer) => {
    if (layer.type === "background" || layer.type === "overlay") {
      return {
        ...layer,
        x: 0,
        y: 0,
        width: targetFormat.width,
        height: targetFormat.height,
      };
    }

    if (layer.type === "source-image" || layer.type === "logo") {
      const nextW = Math.max(40, Math.round(layer.width * uniformScale));
      const nextH = Math.max(40, Math.round(layer.height * uniformScale));
      const nextX = Math.min(
        Math.max(0, Math.round(layer.x * scaleX)),
        Math.max(0, targetFormat.width - nextW)
      );
      const nextY = Math.min(
        Math.max(0, Math.round(layer.y * scaleY)),
        Math.max(0, targetFormat.height - nextH)
      );
      return {
        ...layer,
        x: nextX,
        y: nextY,
        width: nextW,
        height: nextH,
      };
    }

    const nextW = Math.min(
      targetFormat.width - 32,
      Math.max(120, Math.round(layer.width * scaleX))
    );
    const nextH = Math.max(28, Math.round(layer.height * uniformScale));
    const nextX = Math.min(
      Math.max(16, Math.round(layer.x * scaleX)),
      Math.max(16, targetFormat.width - nextW - 16)
    );
    const nextY = Math.min(
      Math.max(16, Math.round(layer.y * scaleY)),
      Math.max(16, targetFormat.height - nextH - 16)
    );
    return {
      ...layer,
      x: nextX,
      y: nextY,
      width: nextW,
      height: nextH,
      fontSize: layer.fontSize
        ? Math.max(14, Math.round(layer.fontSize * uniformScale))
        : undefined,
    };
  });

  return {
    formatId: targetFormat.id,
    width: targetFormat.width,
    height: targetFormat.height,
    layers,
  };
}
