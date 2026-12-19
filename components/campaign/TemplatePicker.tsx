"use client";

import {
  CAMPAIGN_TEMPLATES,
  type CampaignTemplateId,
  type CampaignTemplateMeta,
} from "../../lib/campaign/templates.ts";

interface TemplatePickerProps {
  activeTemplateId: CampaignTemplateId;
  sourceUrl?: string;
  onSelectTemplate: (templateId: CampaignTemplateId) => void;
}

function TemplateMiniPreview({
  tpl,
  sourceUrl,
}: {
  tpl: CampaignTemplateMeta;
  sourceUrl?: string;
}) {
  return (
    <div
      className="relative h-12 w-12 shrink-0 rounded-md overflow-hidden border border-white/10"
      style={{ backgroundColor: tpl.bgSwatch }}
      aria-hidden="true"
    >
      {sourceUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={sourceUrl}
          alt=""
          className={`absolute object-cover ${
            tpl.layoutKind === "full-bleed" || tpl.layoutKind === "cinematic"
              ? "inset-0 h-full w-full opacity-85"
              : tpl.layoutKind === "asymmetric"
                ? "bottom-0 right-0 h-8 w-8"
                : tpl.layoutKind === "split"
                  ? "top-0 right-0 h-full w-1/2"
                  : tpl.layoutKind === "masthead"
                    ? "inset-x-1.5 top-3.5 bottom-2"
                    : "inset-2.5 rounded-[2px]"
          }`}
        />
      ) : null}
      {tpl.layoutKind === "full-bleed" ? (
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/75 flex flex-col justify-between p-1">
          <div className="h-1 w-6 mx-auto rounded-full" style={{ backgroundColor: tpl.textSwatch }} />
          <div className="h-1 w-5 mx-auto rounded-full" style={{ backgroundColor: tpl.accentSwatch }} />
        </div>
      ) : null}
      {tpl.layoutKind === "asymmetric" ? (
        <div className="absolute top-1.5 left-1.5 space-y-1">
          <div className="h-0.5 w-2.5" style={{ backgroundColor: tpl.accentSwatch }} />
          <div className="h-1.5 w-6" style={{ backgroundColor: tpl.textSwatch }} />
        </div>
      ) : null}
      {tpl.layoutKind === "masthead" ? (
        <div className="absolute top-1 inset-x-1.5 h-1.5" style={{ backgroundColor: tpl.textSwatch }} />
      ) : null}
      {tpl.layoutKind === "cinematic" ? (
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30 flex items-end justify-center pb-1.5">
          <div className="h-1 w-7 rounded-full" style={{ backgroundColor: tpl.textSwatch }} />
        </div>
      ) : null}
      {tpl.layoutKind === "split" ? (
        <div className="absolute inset-y-2 left-1.5 w-3.5 flex flex-col justify-center gap-1">
          <div className="h-1 w-full" style={{ backgroundColor: tpl.textSwatch }} />
          <div className="h-0.5 w-2.5" style={{ backgroundColor: tpl.accentSwatch }} />
        </div>
      ) : null}
    </div>
  );
}

export function TemplatePicker({
  activeTemplateId,
  sourceUrl,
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
              className={`flex items-center gap-2.5 rounded-lg border p-2 text-left transition-colors cursor-pointer ${
                active
                  ? "border-[var(--accent-brand)] bg-[var(--accent-brand)]/10"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent-brand)]/60"
              }`}
            >
              <TemplateMiniPreview tpl={tpl} sourceUrl={sourceUrl} />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                  {tpl.name}
                </div>
                <div className="text-[11px] text-[var(--text-secondary)] line-clamp-1">
                  {tpl.subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
