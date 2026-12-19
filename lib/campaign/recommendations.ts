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

export interface CampaignRecommendation {
  headline: string;
  supportingText: string;
  cta: string;
  caption: string;
  hashtags: string[];
  recommendedTemplateId: CampaignTemplateId;
}

export function generateCampaignRecommendations(
  input: CampaignBriefInput
): CampaignRecommendation {
  const brand = input.brandName.trim() || "VELORA";
  const product = input.productType.trim() || "signature collection";
  const audience = input.audience.trim() || "modern creators";

  let headline = "Crafted for modern campaigns.";
  let supportingText = `Designed for ${audience} who value ${product}.`;
  let cta = "Explore now";

  if (input.goal === "launch") {
    headline =
      input.tone === "bold"
        ? `MEET THE NEW ${brand.toUpperCase()}.`
        : "Make your presence unforgettable.";
    supportingText = `Introducing ${product}, tailored for ${audience}.`;
    cta = "Shop the launch";
  } else if (input.goal === "conversion") {
    headline =
      input.tone === "bold"
        ? `ELEVATE YOUR ${product.toUpperCase()} TODAY.`
        : `The ${product} made for ${audience}.`;
    supportingText = `Limited release by ${brand}. Available now.`;
    cta = "Shop now";
  } else if (input.goal === "seasonal") {
    headline = `A seasonal edit by ${brand}.`;
    supportingText = `Curated ${product} for ${audience}.`;
    cta = "View collection";
  } else {
    headline = `${brand} — ${product}.`;
    supportingText = `Crafted with intention for ${audience}.`;
    cta = "Learn more";
  }

  const recommendedTemplateId: CampaignTemplateId =
    input.tone === "bold"
      ? "bold-typography"
      : input.tone === "editorial"
        ? "modern-magazine"
        : input.tone === "minimal"
          ? "minimal-product"
          : "luxury-editorial";

  const hashtags = [
    `#${brand.replace(/\s+/g, "")}`,
    `#${product.replace(/\s+/g, "")}`,
    input.platform === "linkedin" ? "#BrandDesign" : "#CampaignStudio",
  ];

  const caption =
    input.platform === "linkedin"
      ? `${headline} ${supportingText} Discover more from ${brand}. ${hashtags.join(" ")}`
      : `${headline}\n${supportingText}\n\n${hashtags.join(" ")}`;

  return {
    headline,
    supportingText,
    cta,
    caption,
    hashtags,
    recommendedTemplateId,
  };
}
