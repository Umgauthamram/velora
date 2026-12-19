"use client";

import { Download, X } from "lucide-react";
import { useState } from "react";
import type { CampaignExportFormat } from "../../lib/campaign/export.ts";

interface ExportDialogProps {
  open: boolean;
  width: number;
  height: number;
  onClose: () => void;
  onExport: (format: CampaignExportFormat) => void;
}

export function ExportDialog({
  open,
  width,
  height,
  onClose,
  onExport,
}: ExportDialogProps) {
  const [format, setFormat] = useState<CampaignExportFormat>("png");

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Export campaign"
    >
      <div className="max-w-sm w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Export campaign</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="h-8 w-8 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <p className="text-xs text-[var(--text-secondary)]">
          Output resolution: {width} × {height} px (independent of screen zoom).
        </p>

        <div className="grid grid-cols-3 gap-2">
          {(["png", "jpeg", "webp"] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setFormat(fmt)}
              className={`h-9 rounded-lg border text-xs font-medium uppercase cursor-pointer ${
                format === fmt
                  ? "border-[var(--accent-brand)] bg-[var(--accent-brand)]/15 text-[var(--text-primary)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] text-xs font-medium cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onExport(format)}
            className="h-9 px-4 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-xs font-medium inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer"
          >
            <Download size={14} />
            <span>Download</span>
          </button>
        </div>
      </div>
    </div>
  );
}
