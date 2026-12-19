import type { CampaignTemplateId } from "./templates.ts";

export type CampaignGoal = "launch" | "awareness" | "conversion" | "seasonal";
export type CampaignTone = "premium" | "minimal" | "bold" | "editorial";
export type CampaignPlatform = "instagram" | "linkedin" | "poster";

export interface CampaignBriefInput {
  brandName: string;
  productType: string;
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
  variants: CampaignCopyVariant[];
}

export function generateCampaignRecommendations(
  input: CampaignBriefInput
): CampaignRecommendation {
  const brand = input.brandName.trim() || "NOIR";
  const product = input.productType.trim() || "signature collection";
  const audience = input.audience.trim() || "modern creators";

  let variants: CampaignCopyVariant[] = [];

  if (input.goal === "launch") {
    variants = [
      {
        label: "Signature",
        headline:
          input.tone === "bold"
            ? `MEET THE NEW ${brand.toUpperCase()}.`
            : "Your signature. Your scent.",
        supportingText: `Discover ${product}, crafted for ${audience}.`,
        cta: input.tone === "premium" ? `Discover ${brand}` : "Shop the launch",
      },
      {
        label: "Quiet",
        headline: `Introducing ${product}.`,
        supportingText: `A considered release from ${brand}.`,
        cta: "Explore",
      },
      {
        label: "Direct",
        headline: `Made for your next chapter.`,
        supportingText: `${brand} presents ${product} for ${audience}.`,
        cta: "View release",
      },
    ];
  } else if (input.goal === "conversion") {
    variants = [
      {
        label: "Primary",
        headline:
          input.tone === "bold"
            ? `ELEVATE YOUR ${product.toUpperCase()}.`
            : `The ${product} made for ${audience}.`,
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
        headline: `Chosen with intention.`,
        supportingText: `${product} — ready when you are.`,
        cta: "Discover more",
      },
    ];
  } else if (input.goal === "seasonal") {
    variants = [
      {
        label: "Edit",
        headline: `A seasonal edit by ${brand}.`,
        supportingText: `Curated ${product} for ${audience}.`,
        cta: "View collection",
      },
      {
        label: "Mood",
        headline: `Form, light, and season.`,
        supportingText: `${brand} — new perspectives on ${product}.`,
        cta: "Explore the edit",
      },
      {
        label: "Brief",
        headline: `The season begins here.`,
        supportingText: `Introducing ${product}.`,
        cta: "Shop the edit",
      },
    ];
  } else {
    variants = [
      {
        label: "Story",
        headline: `${brand} — ${product}.`,
        supportingText: `Crafted with intention for ${audience}.`,
        cta: "Learn more",
      },
      {
        label: "Identity",
        headline: `Less noise. More presence.`,
        supportingText: `A closer look at ${brand}.`,
        cta: `Discover ${brand}`,
      },
      {
        label: "Minimal",
        headline: `Quietly distinctive.`,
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
    `#${brand.replace(/\s+/g, "")}`,
    `#${product.replace(/\s+/g, "")}`,
    input.platform === "linkedin" ? "#BrandDesign" : "#CampaignStudio",
  ];

  const caption =
    input.platform === "linkedin"
      ? `${primary.headline} ${primary.supportingText} Discover more from ${brand}. ${hashtags.join(" ")}`
      : `${primary.headline}\n${primary.supportingText}\n\n${hashtags.join(" ")}`;

  return {
    headline: primary.headline,
    supportingText: primary.supportingText,
    cta: primary.cta,
    caption,
    hashtags,
    recommendedTemplateId,
    recommendedFilterPreset,
    variants,
  };
}
