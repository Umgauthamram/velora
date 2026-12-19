"use client";

import {
  DEFAULT_CAMPAIGN_FORMATS,
  type CampaignFormat,
  type CampaignFormatId,
} from "../../lib/campaign/types.ts";

interface FormatSelectorProps {
  activeFormatId: CampaignFormatId;
  onSelectFormat: (format: CampaignFormat) => void;
}

export function FormatSelector({
  activeFormatId,
  onSelectFormat,
}: FormatSelectorProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {DEFAULT_CAMPAIGN_FORMATS.map((fmt) => {
        const active = fmt.id === activeFormatId;
        return (
          <button
            key={fmt.id}
            type="button"
            onClick={() => onSelectFormat(fmt)}
            className={`h-8 px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              active
                ? "border-[var(--accent-brand)] bg-[var(--accent-brand)]/15 text-[var(--text-primary)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--accent-brand)]/60"
            }`}
          >
            <span>{fmt.label}</span>
            <span className="text-[10px] opacity-70">{fmt.aspectLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
