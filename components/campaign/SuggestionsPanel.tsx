"use client";

import { Copy, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  generateCampaignRecommendations,
  type CampaignBriefInput,
  type CampaignGoal,
  type CampaignPlatform,
  type CampaignTone,
} from "../../lib/campaign/recommendations.ts";

interface SuggestionsPanelProps {
  onApplyToCanvas: (values: {
    brandName: string;
    headline: string;
    supportingText: string;
    cta: string;
  }) => void;
}

export function SuggestionsPanel({ onApplyToCanvas }: SuggestionsPanelProps) {
  const [brief, setBrief] = useState<CampaignBriefInput>({
    brandName: "NOIR",
    productType: "Luxury perfume",
    audience: "Young professionals",
    goal: "launch",
    tone: "premium",
    platform: "instagram",
  });
  const [variantIdx, setVariantIdx] = useState(0);

  const rec = generateCampaignRecommendations(brief);
  const activeVariant = rec.variants[variantIdx % rec.variants.length] ?? rec.variants[0];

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
            value={brief.brandName}
            onChange={(e) =>
              setBrief((b) => ({ ...b, brandName: e.target.value }))
            }
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-1.5 text-xs"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[var(--text-secondary)]">Product</span>
          <input
            type="text"
            value={brief.productType}
            onChange={(e) =>
              setBrief((b) => ({ ...b, productType: e.target.value }))
            }
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-1.5 text-xs"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[var(--text-secondary)]">Goal</span>
          <select
            value={brief.goal}
            onChange={(e) => {
              setVariantIdx(0);
              setBrief((b) => ({
                ...b,
                goal: e.target.value as CampaignGoal,
              }));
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
              setVariantIdx(0);
              setBrief((b) => ({
                ...b,
                tone: e.target.value as CampaignTone,
              }));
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
              setBrief((b) => ({
                ...b,
                platform: e.target.value as CampaignPlatform,
              }))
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
            onClick={() => setVariantIdx(idx)}
            className={`h-7 rounded-md border text-[10px] font-medium cursor-pointer ${
              idx === variantIdx % rec.variants.length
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

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            onApplyToCanvas({
              brandName: brief.brandName.trim() || "NOIR",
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
