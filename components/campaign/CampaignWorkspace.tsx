"use client";

import { FolderOpen, ImagePlus, LayoutTemplate, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import type {
  CampaignInitialAsset,
  CampaignProjectImageOption,
} from "../../app/campaign/page.tsx";
import { AppShell } from "../layout/AppShell.tsx";

interface CampaignWorkspaceProps {
  userRole: "user" | "admin" | "super_admin";
  initialAsset: CampaignInitialAsset | null;
  initialAssetError: string | null;
  projectImages: CampaignProjectImageOption[];
}

export function CampaignWorkspace({
  userRole,
  initialAsset,
  initialAssetError,
  projectImages,
}: CampaignWorkspaceProps) {
  const [selectedImage, setSelectedImage] = useState<{
    url: string;
    label: string;
    assetId?: string;
  } | null>(
    initialAsset
      ? {
          url: initialAsset.url,
          label: initialAsset.label,
          assetId: initialAsset.id,
        }
      : null
  );
  const [isDragging, setIsDragging] = useState(false);
  const [showProjectPicker, setShowProjectPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleLocalFile(file: File) {
    const allowed = ["image/png", "image/jpeg", "image/webp"];
    if (!allowed.includes(file.type)) {
      toast.error("Please upload a PNG, JPEG, or WebP image.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      toast.error("Image must be 15 MB or smaller.");
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setSelectedImage({
      url: objectUrl,
      label: file.name,
    });
  }

  return (
    <AppShell title="Campaign Studio" userRole={userRole}>
      <div className="min-h-full flex flex-col">
        {initialAssetError && !selectedImage ? (
          <div className="mx-auto mt-6 max-w-xl w-full px-4">
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-[var(--text-primary)]">
              {initialAssetError}
            </div>
          </div>
        ) : null}

        {!selectedImage ? (
          <div className="flex-1 flex items-center justify-center p-6">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) {
                  handleLocalFile(file);
                }
              }}
              className={`max-w-lg w-full rounded-2xl border-2 border-dashed p-8 text-center space-y-5 transition-colors ${
                isDragging
                  ? "border-[var(--accent-brand)] bg-[var(--accent-brand)]/5"
                  : "border-[var(--border-subtle)] bg-[var(--bg-card)]"
              }`}
            >
              <div className="mx-auto h-12 w-12 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--accent-brand)]">
                <LayoutTemplate size={22} aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h1 className="text-xl font-semibold tracking-tight">
                  Create a campaign
                </h1>
                <p className="text-sm text-[var(--text-secondary)]">
                  Turn a saved image or upload into a ready-to-publish design.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-10 px-4 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-sm font-medium inline-flex items-center gap-2 hover:opacity-90 cursor-pointer"
                >
                  <ImagePlus size={16} aria-hidden="true" />
                  <span>Upload image</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowProjectPicker(true)}
                  className="h-10 px-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-sm font-medium inline-flex items-center gap-2 hover:border-[var(--accent-brand)] cursor-pointer"
                >
                  <FolderOpen size={16} aria-hidden="true" />
                  <span>Choose from projects</span>
                </button>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Drag and drop PNG, JPEG, or WebP here, or pick an existing
                project image.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    handleLocalFile(file);
                  }
                  e.target.value = "";
                }}
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col p-6 gap-4">
            <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
              <div>
                <h1 className="text-lg font-semibold">Campaign Studio</h1>
                <p className="text-xs text-[var(--text-secondary)]">
                  Source: {selectedImage.label}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-medium hover:border-[var(--accent-brand)] cursor-pointer"
              >
                Change image
              </button>
            </div>
            <div className="flex-1 flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedImage.url}
                alt={selectedImage.label}
                className="max-h-[65vh] max-w-full rounded-lg object-contain"
              />
            </div>
          </div>
        )}

        {showProjectPicker ? (
          <div
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Choose from projects"
          >
            <div className="max-w-2xl w-full max-h-[80vh] flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
                <h2 className="text-base font-semibold">
                  Choose from projects
                </h2>
                <button
                  type="button"
                  onClick={() => setShowProjectPicker(false)}
                  aria-label="Close"
                  className="h-8 w-8 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="p-5 overflow-y-auto">
                {projectImages.length === 0 ? (
                  <p className="text-sm text-[var(--text-secondary)] text-center py-8">
                    No saved project images yet. Save an image in Studio or
                    upload one directly.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {projectImages.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSelectedImage({
                            url: item.url,
                            label: `${item.projectName} (${item.id.slice(0, 8)})`,
                            assetId: item.id,
                          });
                          setShowProjectPicker(false);
                        }}
                        className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] overflow-hidden text-left hover:border-[var(--accent-brand)] transition-colors cursor-pointer"
                      >
                        <div className="aspect-square bg-black/20 overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.url}
                            alt={item.projectName}
                            className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform"
                          />
                        </div>
                        <div className="p-2.5">
                          <p className="text-xs font-medium truncate">
                            {item.projectName}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
