"use client";

import { Copy, Sparkles } from "lucide-react";
import { toast } from "sonner";
import {
  generateCampaignRecommendations,
  type CampaignBriefInput,
  type CampaignCategory,
  type CampaignGoal,
  type CampaignPlatform,
  type CampaignTone,
} from "../../lib/campaign/recommendations.ts";

interface SuggestionsPanelProps {
  brief: CampaignBriefInput;
  variantIdx: number;
  textColor?: string;
  ctaColor?: string;
  onChangeTextColor?: (hex: string) => void;
  onChangeCtaColor?: (hex: string) => void;
  onChangeBrief: (next: CampaignBriefInput) => void;
  onChangeVariantIdx: (idx: number) => void;
  onApplyToCanvas: (values: {
    brandName: string;
    headline: string;
    supportingText: string;
    cta: string;
  }) => void;
}

export function SuggestionsPanel({
  brief,
  variantIdx,
  textColor = "#ffffff",
  ctaColor = "#14b8a6",
  onChangeTextColor,
  onChangeCtaColor,
  onChangeBrief,
  onChangeVariantIdx,
  onApplyToCanvas,
}: SuggestionsPanelProps) {
  const rec = generateCampaignRecommendations(brief);
  const safeIdx = variantIdx % rec.variants.length;
  const activeVariant = rec.variants[safeIdx] ?? rec.variants[0];

  return (
    <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
          <Sparkles size={14} className="text-[var(--accent-brand)]" />
          <span>Copy Suggestions</span>
        </div>
        <span className="text-[10px] text-[var(--text-muted)]">Rule-based</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="block space-y-1">
          <span className="text-[var(--text-secondary)]">Brand</span>
          <input
            type="text"
            placeholder="Brand name"
            value={brief.brandName}
            onChange={(e) =>
              onChangeBrief({ ...brief, brandName: e.target.value })
            }
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-1.5 text-xs"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[var(--text-secondary)]">Product</span>
          <input
            type="text"
            placeholder="Product name"
            value={brief.productType}
            onChange={(e) =>
              onChangeBrief({ ...brief, productType: e.target.value })
            }
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-1.5 text-xs"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[var(--text-secondary)]">Category</span>
          <select
            value={brief.category ?? "general"}
            onChange={(e) => {
              onChangeVariantIdx(0);
              onChangeBrief({
                ...brief,
                category: e.target.value as CampaignCategory,
              });
            }}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-1.5 text-xs"
          >
            <option value="general">Auto-detect</option>
            <option value="fragrance">Fragrance</option>
            <option value="footwear">Footwear</option>
            <option value="skincare">Skincare</option>
            <option value="apparel">Apparel</option>
            <option value="electronics">Electronics</option>
            <option value="home">Home & Living</option>
          </select>
        </label>
        <label className="block space-y-1">
          <span className="text-[var(--text-secondary)]">Audience</span>
          <input
            type="text"
            placeholder="Target audience"
            value={brief.audience}
            onChange={(e) =>
              onChangeBrief({ ...brief, audience: e.target.value })
            }
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-1.5 text-xs"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[var(--text-secondary)]">Goal</span>
          <select
            value={brief.goal}
            onChange={(e) => {
              onChangeVariantIdx(0);
              onChangeBrief({
                ...brief,
                goal: e.target.value as CampaignGoal,
              });
            }}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-1.5 text-xs"
          >
            <option value="launch">Product launch</option>
            <option value="awareness">Brand awareness</option>
            <option value="conversion">Conversion</option>
            <option value="seasonal">Seasonal</option>
          </select>
        </label>
        <label className="block space-y-1">
          <span className="text-[var(--text-secondary)]">Tone</span>
          <select
            value={brief.tone}
            onChange={(e) => {
              onChangeVariantIdx(0);
              onChangeBrief({
                ...brief,
                tone: e.target.value as CampaignTone,
              });
            }}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-1.5 text-xs"
          >
            <option value="premium">Premium</option>
            <option value="minimal">Minimal</option>
            <option value="editorial">Editorial</option>
            <option value="bold">Bold</option>
          </select>
        </label>
        <label className="col-span-2 block space-y-1">
          <span className="text-[var(--text-secondary)]">Platform</span>
          <select
            value={brief.platform}
            onChange={(e) =>
              onChangeBrief({
                ...brief,
                platform: e.target.value as CampaignPlatform,
              })
            }
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-1.5 text-xs"
          >
            <option value="instagram">Instagram</option>
            <option value="linkedin">LinkedIn</option>
            <option value="poster">Poster / Print</option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-3 gap-1">
        {rec.variants.map((variant, idx) => (
          <button
            key={variant.label}
            type="button"
            onClick={() => onChangeVariantIdx(idx)}
            className={`h-7 rounded-md border text-[10px] font-medium cursor-pointer ${
              idx === safeIdx
                ? "border-[var(--accent-brand)] bg-[var(--accent-brand)]/15 text-[var(--text-primary)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
            }`}
          >
            {variant.label}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2.5 space-y-1">
        <div className="font-semibold text-[var(--text-primary)]">
          {activeVariant.headline}
        </div>
        <div className="text-[var(--text-secondary)]">
          {activeVariant.supportingText}
        </div>
        <div className="text-[11px] text-[var(--accent-brand)]">
          CTA: {activeVariant.cta}
        </div>
      </div>

      {onChangeTextColor || onChangeCtaColor ? (
        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[var(--border-subtle)]">
          {onChangeTextColor ? (
            <label className="block space-y-1">
              <span className="text-[var(--text-secondary)]">Text colour</span>
              <input
                type="color"
                value={textColor}
                onChange={(e) => onChangeTextColor(e.target.value)}
                className="h-8 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-0.5 cursor-pointer"
              />
            </label>
          ) : null}
          {onChangeCtaColor ? (
            <label className="block space-y-1">
              <span className="text-[var(--text-secondary)]">CTA colour</span>
              <input
                type="color"
                value={ctaColor}
                onChange={(e) => onChangeCtaColor(e.target.value)}
                className="h-8 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-0.5 cursor-pointer"
              />
            </label>
          ) : null}
        </div>
      ) : null}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            onApplyToCanvas({
              brandName: brief.brandName.trim() || "Brand",
              headline: activeVariant.headline,
              supportingText: activeVariant.supportingText,
              cta: activeVariant.cta,
            });
            toast.success("Applied campaign copy to canvas.");
          }}
          className="flex-1 h-8 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] font-medium hover:opacity-90 cursor-pointer"
        >
          Apply to canvas
        </button>
        <button
          type="button"
          onClick={() => {
            const caption = `${activeVariant.headline}\n${activeVariant.supportingText}\n\n${rec.hashtags.join(" ")}`;
            void navigator.clipboard.writeText(caption);
            toast.success("Caption copied.");
          }}
          title="Copy caption"
          className="h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] inline-flex items-center gap-1 hover:border-[var(--accent-brand)] cursor-pointer"
        >
          <Copy size={13} />
          <span>Caption</span>
        </button>
      </div>
    </div>
  );
}
