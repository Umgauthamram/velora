import type { CampaignTemplateId } from "./templates.ts";

export type CampaignGoal = "launch" | "awareness" | "conversion" | "seasonal";
export type CampaignTone = "premium" | "minimal" | "bold" | "editorial";
export type CampaignPlatform = "instagram" | "linkedin" | "poster";
export type CampaignCategory =
  | "general"
  | "fragrance"
  | "footwear"
  | "skincare"
  | "apparel"
  | "electronics"
  | "home";

export interface CampaignBriefInput {
  brandName: string;
  productType: string;
  category?: CampaignCategory;
  audience: string;
  goal: CampaignGoal;
  tone: CampaignTone;
  platform: CampaignPlatform;
}

export interface CampaignCopyVariant {
  label: string;
  headline: string;
  supportingText: string;
  cta: string;
}

export interface CampaignRecommendation {
  headline: string;
  supportingText: string;
  cta: string;
  caption: string;
  hashtags: string[];
  recommendedTemplateId: CampaignTemplateId;
  recommendedFilterPreset: string;
  detectedCategory: CampaignCategory;
  variants: CampaignCopyVariant[];
}

export function detectProductCategory(
  productType: string,
  explicit?: CampaignCategory
): CampaignCategory {
  if (explicit && explicit !== "general") return explicit;
  const lower = productType.toLowerCase();
  if (/\b(perfume|fragrance|cologne|scent|eau de)\b/.test(lower)) {
    return "fragrance";
  }
  if (/\b(shoe|shoes|sneaker|sneakers|boot|boots|footwear|runner|running)\b/.test(lower)) {
    return "footwear";
  }
  if (/\b(serum|skincare|cream|lotion|cleanser|moisturizer|cosmetic|beauty)\b/.test(lower)) {
    return "skincare";
  }
  if (/\b(shirt|jacket|dress|coat|hoodie|apparel|fashion|clothing|watch|bag)\b/.test(lower)) {
    return "apparel";
  }
  if (/\b(phone|laptop|headphone|speaker|camera|watch|audio|tech|device|gadget)\b/.test(lower)) {
    return "electronics";
  }
  if (/\b(lamp|chair|vase|mug|kettle|candle|home|furniture|ceramic|linen)\b/.test(lower)) {
    return "home";
  }
  return "general";
}

function getCategoryLeadLine(category: CampaignCategory, product: string): string {
  switch (category) {
    case "fragrance":
      return "A signature presence.";
    case "footwear":
      return "Built for every stride.";
    case "skincare":
      return "Care crafted for daily glow.";
    case "apparel":
      return "Tailored for everyday movement.";
    case "electronics":
      return "Precision engineered for daily use.";
    case "home":
      return "Designed to live with you.";
    default:
      return product ? `Introducing ${product}.` : "Made for what matters next.";
  }
}

function toHashtag(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9]/g, "");
  return cleaned ? `#${cleaned}` : "";
}

export function generateCampaignRecommendations(
  input: CampaignBriefInput
): CampaignRecommendation {
  const brand = input.brandName.trim() || "Brand";
  const product = input.productType.trim() || "new release";
  const audience = input.audience.trim();
  const category = detectProductCategory(product, input.category);
  const categoryLead = getCategoryLeadLine(category, product);
  const audiencePhrase = audience ? ` for ${audience}` : "";

  let variants: CampaignCopyVariant[] = [];

  if (input.goal === "launch") {
    variants = [
      {
        label: "Primary",
        headline:
          input.tone === "bold"
            ? `MEET ${product.toUpperCase()}.`
            : categoryLead,
        supportingText: `Introducing ${product} by ${brand}${audiencePhrase}.`,
        cta: input.tone === "premium" ? `Discover ${brand}` : "Shop the launch",
      },
      {
        label: "Quiet",
        headline: `Introducing ${product}.`,
        supportingText: `A considered release from ${brand}${audiencePhrase}.`,
        cta: "Explore",
      },
      {
        label: "Direct",
        headline: `${brand}. Now launching.`,
        supportingText: `${product}, thoughtfully crafted${audiencePhrase}.`,
        cta: "View release",
      },
    ];
  } else if (input.goal === "conversion") {
    variants = [
      {
        label: "Primary",
        headline:
          input.tone === "bold"
            ? `UPGRADE YOUR ${product.toUpperCase()}.`
            : `The ${product} made${audiencePhrase || " for today"}.`,
        supportingText: `Available now from ${brand}.`,
        cta: "Shop now",
      },
      {
        label: "Minimal",
        headline: `${brand}. Now available.`,
        supportingText: `Explore ${product}.`,
        cta: "Order now",
      },
      {
        label: "Editorial",
        headline: "Chosen with intention.",
        supportingText: `${product} — ready when you are.`,
        cta: "Discover more",
      },
    ];
  } else if (input.goal === "seasonal") {
    variants = [
      {
        label: "Edit",
        headline: `A seasonal edit by ${brand}.`,
        supportingText: `Curated ${product}${audiencePhrase}.`,
        cta: "View collection",
      },
      {
        label: "Mood",
        headline: "Form, light, and season.",
        supportingText: `${brand} — a fresh take on ${product}.`,
        cta: "Explore the edit",
      },
      {
        label: "Brief",
        headline: "The season begins here.",
        supportingText: `Discover ${product}${audiencePhrase}.`,
        cta: "Shop the edit",
      },
    ];
  } else {
    variants = [
      {
        label: "Story",
        headline: `${brand} — ${product}.`,
        supportingText: `${categoryLead}${audience ? ` Made for ${audience}.` : ""}`,
        cta: "Learn more",
      },
      {
        label: "Identity",
        headline: "Less noise. More presence.",
        supportingText: `A closer look at ${brand}.`,
        cta: `Discover ${brand}`,
      },
      {
        label: "Minimal",
        headline: "Quietly distinctive.",
        supportingText: `${product} by ${brand}.`,
        cta: "Explore",
      },
    ];
  }

  const primary = variants[0];

  const recommendedTemplateId: CampaignTemplateId =
    input.tone === "bold"
      ? "bold-typography"
      : input.tone === "editorial"
        ? "modern-magazine"
        : input.tone === "minimal"
          ? "minimal-product"
          : "luxury-editorial";

  const recommendedFilterPreset =
    input.tone === "bold"
      ? "cinematic"
      : input.tone === "minimal"
        ? "studio-clean"
        : input.tone === "editorial"
          ? "monochrome"
          : "warm-ivory";

  const hashtags = [
    toHashtag(brand),
    toHashtag(product),
    input.platform === "linkedin" ? "#BrandDesign" : "#CampaignStudio",
  ].filter(Boolean);

  const caption =
    input.platform === "linkedin"
      ? `${primary.headline} ${primary.supportingText} ${hashtags.join(" ")}`
      : `${primary.headline}\n${primary.supportingText}\n\n${hashtags.join(" ")}`;

  return {
    headline: primary.headline,
    supportingText: primary.supportingText,
    cta: primary.cta,
    caption,
    hashtags,
    recommendedTemplateId,
    recommendedFilterPreset,
    detectedCategory: category,
    variants,
  };
}
