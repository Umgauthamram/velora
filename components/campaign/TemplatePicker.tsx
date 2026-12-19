"use client";

import {
  CAMPAIGN_TEMPLATES,
  type CampaignTemplateId,
} from "../../lib/campaign/templates.ts";

interface TemplatePickerProps {
  activeTemplateId: CampaignTemplateId;
  onSelectTemplate: (templateId: CampaignTemplateId) => void;
}

export function TemplatePicker({
  activeTemplateId,
  onSelectTemplate,
}: TemplatePickerProps) {
  return (
    <div className="space-y-1.5">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] px-1">
        Templates
      </h2>
      <div className="grid grid-cols-1 gap-1.5">
        {CAMPAIGN_TEMPLATES.map((tpl) => {
          const active = tpl.id === activeTemplateId;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onSelectTemplate(tpl.id)}
              className={`rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                active
                  ? "border-[var(--accent-brand)] bg-[var(--accent-brand)]/10"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent-brand)]/60"
              }`}
            >
              <div className="text-xs font-medium text-[var(--text-primary)]">
                {tpl.name}
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                {tpl.subtitle}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
