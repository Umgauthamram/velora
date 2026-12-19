"use client";

import type Konva from "konva";
import { BookmarkPlus, Download, FolderOpen, ImagePlus, LayoutTemplate, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { toast } from "sonner";
import type {
  CampaignInitialAsset,
  CampaignProjectImageOption,
} from "../../app/campaign/page.tsx";
import {
  downloadBlob,
  exportStageToBlob,
  getExportExtension,
  type CampaignExportFormat,
} from "../../lib/campaign/export.ts";
import { validateAndCreateLocalImageUrl } from "../../lib/campaign/asset-loader.ts";
import { extractPaletteFromImageUrl } from "../../lib/campaign/palette.ts";
import {
  campaignHistoryReducer,
  createDefaultCampaignDocument,
  createInitialHistoryState,
} from "../../lib/campaign/history.ts";
import {
  buildTemplateDocument,
  reflowDocumentToFormat,
  type CampaignTemplateId,
} from "../../lib/campaign/templates.ts";
import type { CampaignBriefInput } from "../../lib/campaign/recommendations.ts";
import { DEFAULT_CAMPAIGN_FORMATS } from "../../lib/campaign/types.ts";
import { AppShell } from "../layout/AppShell.tsx";
import { CampaignToolbar } from "./CampaignToolbar.tsx";
import { DepthTextPanel } from "./DepthTextPanel.tsx";
import { ExportDialog } from "./ExportDialog.tsx";
import { FiltersPanel } from "./FiltersPanel.tsx";
import { FormatSelector } from "./FormatSelector.tsx";
import { LayerPanel } from "./LayerPanel.tsx";
import { PropertiesPanel } from "./PropertiesPanel.tsx";
import { SuggestionsPanel } from "./SuggestionsPanel.tsx";
import { TemplatePicker } from "./TemplatePicker.tsx";

const CampaignCanvas = dynamic(
  () => import("./CampaignCanvas.tsx").then((m) => m.CampaignCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="h-[460px] w-[460px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] animate-pulse" />
    ),
  }
);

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
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [imagesReady, setImagesReady] = useState(false);
  const [isMaskPainting, setIsMaskPainting] = useState(false);
  const [maskBrushMode, setMaskBrushMode] = useState<"keep" | "erase">("keep");
  const [maskBrushSize, setMaskBrushSize] = useState(0.025);
  const [activeTab, setActiveTab] = useState<"design" | "photo" | "copy" | "layers">("design");
  const [brief, setBrief] = useState<CampaignBriefInput>({
    brandName: "",
    productType: "",
    category: "general",
    audience: "",
    goal: "launch",
    tone: "premium",
    platform: "instagram",
  });
  const [variantIdx, setVariantIdx] = useState(0);
  const [activeTemplateId, setActiveTemplateId] =
    useState<CampaignTemplateId>("luxury-editorial");
  const [palette, setPalette] = useState<string[]>([]);
  const [zoom, setZoom] = useState(0.48);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const canvasViewportRef = useRef<HTMLDivElement>(null);

  const [history, dispatch] = useReducer(
    campaignHistoryReducer,
    createDefaultCampaignDocument(initialAsset?.url ?? ""),
    createInitialHistoryState
  );

  const fitCanvasToViewport = useCallback(() => {
    const el = canvasViewportRef.current;
    if (!el) return;
    const availW = Math.max(240, el.clientWidth - 48);
    const availH = Math.max(240, el.clientHeight - 48);
    const scale = Math.min(
      availW / history.present.width,
      availH / history.present.height,
      1
    );
    setZoom(Math.max(0.15, Math.round(scale * 100) / 100));
  }, [history.present.width, history.present.height]);

  useEffect(() => {
    if (selectedImage) {
      fitCanvasToViewport();
    }
  }, [selectedImage, fitCanvasToViewport]);

  useEffect(() => {
    if (!selectedImage) {
      return;
    }
    let cancelled = false;
    extractPaletteFromImageUrl(selectedImage.url)
      .then((colors) => {
        if (!cancelled) setPalette(colors);
      })
      .catch(() => {
        if (!cancelled) setPalette([]);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedImage]);

  function openImageInEditor(image: {
    url: string;
    label: string;
    assetId?: string;
  }) {
    setImagesReady(false);
    setSelectedImage(image);
    dispatch({
      type: "INIT_DOCUMENT",
      document: createDefaultCampaignDocument(image.url),
    });
  }

  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (selectedImage) {
      fitCanvasToViewport();
    }
  }, [selectedImage, fitCanvasToViewport]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, []);

  async function handleLocalFile(file: File) {
    const result = await validateAndCreateLocalImageUrl(file);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    objectUrlRef.current = result.url;
    openImageInEditor({
      url: result.url,
      label: file.name,
    });
  }

  useEffect(() => {
    if (selectedImage) {
      fitCanvasToViewport();
    }
  }, [selectedImage, fitCanvasToViewport]);

  useEffect(() => {
    if (history.past.length === 0) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [history.past.length]);

  useEffect(() => {
    if (!selectedImage) return;
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        dispatch({ type: "UNDO" });
        return;
      }
      if (mod && e.key.toLowerCase() === "z" && e.shiftKey) {
        e.preventDefault();
        dispatch({ type: "REDO" });
        return;
      }
      if (mod && e.key.toLowerCase() === "d" && history.selectedLayerId) {
        e.preventDefault();
        dispatch({ type: "DUPLICATE_LAYER", layerId: history.selectedLayerId });
        return;
      }
      if (e.key === "Escape") {
        if (isMaskPainting) {
          setIsMaskPainting(false);
        } else {
          dispatch({ type: "SELECT_LAYER", layerId: null });
        }
        return;
      }
      if (isMaskPainting) {
        return;
      }
      if (
        (e.key === "Delete" || e.key === "Backspace") &&
        history.selectedLayerId
      ) {
        e.preventDefault();
        dispatch({ type: "DELETE_LAYER", layerId: history.selectedLayerId });
        return;
      }
      if (
        history.selectedLayerId &&
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)
      ) {
        const layer = history.present.layers.find(
          (l) => l.id === history.selectedLayerId
        );
        if (!layer || layer.locked || layer.type === "background") return;
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx =
          e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        const dy =
          e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        dispatch({
          type: "UPDATE_LAYER",
          layerId: layer.id,
          patch: { x: layer.x + dx, y: layer.y + dy },
        });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedImage, isMaskPainting, history.selectedLayerId, history.present.layers]);

  const selectedLayer =
    history.present.layers.find((l) => l.id === history.selectedLayerId) ??
    null;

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
          <div className="flex-1 flex flex-col p-4 gap-4 min-h-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-base font-semibold">Campaign Studio</h1>
                <p className="text-xs text-[var(--text-secondary)]">
                  Source: {selectedImage.label}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <FormatSelector
                  activeFormatId={history.present.formatId}
                  onSelectFormat={(fmt) =>
                    dispatch({
                      type: "REPLACE_DOCUMENT",
                      document: reflowDocumentToFormat(history.present, fmt),
                    })
                  }
                />
                <button
                  type="button"
                  disabled={!imagesReady || isSaving}
                  title="Save edited picture to Collections → Edited Pictures"
                  onClick={() => {
                    const stage = stageRef.current;
                    if (!stage || !imagesReady) {
                      toast.error("Please wait for the image to finish loading.");
                      return;
                    }
                    setIsSaving(true);
                    setIsExporting(true);
                    void (async () => {
                      try {
                        await new Promise<void>((r) =>
                          requestAnimationFrame(() => r())
                        );
                        const { blob, width, height } = await exportStageToBlob({
                          stage,
                          docWidth: history.present.width,
                          docHeight: history.present.height,
                          format: "png",
                        });
                        const form = new FormData();
                        form.append(
                          "file",
                          new File(
                            [blob],
                            `velora-edited-${history.present.formatId}.png`,
                            { type: "image/png" }
                          )
                        );
                        form.append("width", String(width));
                        form.append("height", String(height));
                        if (selectedImage.assetId) {
                          form.append("sourceAssetId", selectedImage.assetId);
                        }
                        const res = await fetch("/api/campaign/save", {
                          method: "POST",
                          body: form,
                        });
                        const data = (await res.json()) as {
                          projectName?: string;
                          message?: string;
                        };
                        if (!res.ok) {
                          toast.error(
                            data.message ?? "Could not save edited image."
                          );
                          return;
                        }
                        toast.success(
                          `Saved to ${data.projectName ?? "Edited Pictures"} in Collections.`
                        );
                      } catch {
                        toast.error("Could not save edited image.");
                      } finally {
                        setIsExporting(false);
                        setIsSaving(false);
                      }
                    })();
                  }}
                  className="h-8 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-medium inline-flex items-center gap-1.5 hover:border-[var(--accent-brand)] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  <BookmarkPlus size={14} />
                  <span>{isSaving ? "Saving…" : "Save"}</span>
                </button>
                <button
                  type="button"
                  disabled={!imagesReady}
                  title={
                    imagesReady
                      ? "Export campaign artwork"
                      : "Waiting for image to finish loading"
                  }
                  onClick={() => {
                    if (!imagesReady) {
                      toast.error("Please wait for the image to finish loading.");
                      return;
                    }
                    setShowExportDialog(true);
                  }}
                  className="h-8 px-3 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-xs font-medium inline-flex items-center gap-1.5 hover:opacity-90 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Download size={14} />
                  <span>{imagesReady ? "Export" : "Loading…"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (
                      history.past.length > 0 &&
                      !window.confirm(
                        "You have unsaved campaign edits. Change image and discard them?"
                      )
                    ) {
                      return;
                    }
                    setIsMaskPainting(false);
                    setSelectedImage(null);
                  }}
                  className="h-8 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-medium hover:border-[var(--accent-brand)] cursor-pointer"
                >
                  Change image
                </button>
              </div>
            </div>

            <CampaignToolbar
              canUndo={history.past.length > 0}
              canRedo={history.future.length > 0}
              zoom={zoom}
              onUndo={() => dispatch({ type: "UNDO" })}
              onRedo={() => dispatch({ type: "REDO" })}
              onZoomIn={() =>
                setZoom((z) => Math.min(1.5, Math.round((z + 0.1) * 100) / 100))
              }
              onZoomOut={() =>
                setZoom((z) => Math.max(0.15, Math.round((z - 0.1) * 100) / 100))
              }
              onFit={fitCanvasToViewport}
              onAddText={() =>
                dispatch({
                  type: "ADD_LAYER",
                  layer: {
                    id: `text-${Date.now().toString(36)}`,
                    type: "supporting-text",
                    name: "Text Layer",
                    x: 120,
                    y: 120,
                    width: 480,
                    height: 60,
                    scaleX: 1,
                    scaleY: 1,
                    rotation: 0,
                    opacity: 1,
                    visible: true,
                    locked: false,
                    text: "New campaign text",
                    fontFamily: "Inter, sans-serif",
                    fontSize: 32,
                    fontWeight: "600",
                    fill: "#ffffff",
                    align: "left",
                  },
                })
              }
              onAddShape={() =>
                dispatch({
                  type: "ADD_LAYER",
                  layer: {
                    id: `shape-${Date.now().toString(36)}`,
                    type: "shape",
                    name: "Accent Shape",
                    x: 80,
                    y: 80,
                    width: 180,
                    height: 180,
                    scaleX: 1,
                    scaleY: 1,
                    rotation: 0,
                    opacity: 0.85,
                    visible: true,
                    locked: false,
                    shapeKind: "rect",
                    backgroundColor: "#14b8a6",
                    borderRadius: 24,
                  },
                })
              }
              onAddOverlay={() =>
                dispatch({
                  type: "ADD_LAYER",
                  layer: {
                    id: `overlay-${Date.now().toString(36)}`,
                    type: "overlay",
                    name: "Colour Overlay",
                    x: 0,
                    y: 0,
                    width: history.present.width,
                    height: history.present.height,
                    scaleX: 1,
                    scaleY: 1,
                    rotation: 0,
                    opacity: 0.25,
                    visible: true,
                    locked: false,
                    backgroundColor: "#000000",
                  },
                })
              }
              onReset={() => {
                if (
                  window.confirm(
                    "Reset this campaign composition to its initial layout?"
                  )
                ) {
                  dispatch({ type: "RESET_DOCUMENT" });
                }
              }}
            />

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4 min-h-0">
              <div
                ref={canvasViewportRef}
                className="min-h-[420px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] flex items-center justify-center overflow-auto p-6"
              >
                <CampaignCanvas
                  document={history.present}
                  selectedLayerId={history.selectedLayerId}
                  zoom={zoom}
                  isExporting={isExporting}
                  isMaskPainting={isMaskPainting}
                  maskBrushMode={maskBrushMode}
                  maskBrushSize={maskBrushSize}
                  maskStrokes={history.present.maskStrokes ?? []}
                  stageRef={stageRef}
                  onSelectLayer={(layerId) =>
                    dispatch({ type: "SELECT_LAYER", layerId })
                  }
                  onCommitLayerChange={(layerId, patch) =>
                    dispatch({ type: "UPDATE_LAYER", layerId, patch })
                  }
                  onAddMaskStroke={(stroke) =>
                    dispatch({ type: "ADD_MASK_STROKE", stroke })
                  }
                  onImagesReadyChange={setImagesReady}
                />
              </div>

              <aside className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] flex flex-col overflow-hidden max-h-[calc(100vh-12rem)]">
                <div className="grid grid-cols-4 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1 gap-1 shrink-0">
                  {(
                    [
                      { id: "design", label: "Design" },
                      { id: "photo", label: "Photo" },
                      { id: "copy", label: "Copy" },
                      { id: "layers", label: "Layers" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`h-8 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                        activeTab === tab.id
                          ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="p-4 space-y-4 overflow-y-auto flex-1">
                  {activeTab === "design" ? (
                    <>
                      <TemplatePicker
                        activeTemplateId={history.present.templateId ?? activeTemplateId}
                        sourceUrl={selectedImage.url}
                        onSelectTemplate={(templateId) => {
                          setActiveTemplateId(templateId);
                          const fmt =
                            DEFAULT_CAMPAIGN_FORMATS.find(
                              (f) => f.id === history.present.formatId
                            ) ?? DEFAULT_CAMPAIGN_FORMATS[0];
                          dispatch({
                            type: "REPLACE_DOCUMENT",
                            document: buildTemplateDocument(
                              templateId,
                              fmt,
                              selectedImage.url,
                              history.present
                            ),
                          });
                        }}
                      />
                      {palette.length > 0 ? (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between px-1">
                            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                              Image Palette
                            </h2>
                            <span className="text-[10px] text-[var(--text-muted)]">
                              {selectedLayer ? `→ ${selectedLayer.name}` : "→ Background"}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-2 px-1">
                            {palette.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                title={`Apply ${hex} to ${selectedLayer ? selectedLayer.name : "background"}`}
                                onClick={() => {
                                  if (
                                    selectedLayer &&
                                    (selectedLayer.type === "brand-text" ||
                                      selectedLayer.type === "headline" ||
                                      selectedLayer.type === "supporting-text")
                                  ) {
                                    dispatch({
                                      type: "UPDATE_LAYER",
                                      layerId: selectedLayer.id,
                                      patch: { fill: hex },
                                    });
                                  } else if (selectedLayer) {
                                    dispatch({
                                      type: "UPDATE_LAYER",
                                      layerId: selectedLayer.id,
                                      patch: {
                                        backgroundColor: hex,
                                        gradientTo: undefined,
                                      },
                                    });
                                  } else {
                                    dispatch({
                                      type: "UPDATE_LAYER",
                                      layerId: "bg-1",
                                      patch: {
                                        backgroundColor: hex,
                                        gradientTo: undefined,
                                      },
                                    });
                                  }
                                  toast.success(`Applied ${hex}`);
                                }}
                                className="group flex flex-col items-center gap-0.5 cursor-pointer"
                              >
                                <span
                                  className="h-7 w-7 rounded-full border border-[var(--border-subtle)] group-hover:scale-110 transition-transform block"
                                  style={{ backgroundColor: hex }}
                                />
                                <span className="text-[9px] text-[var(--text-muted)] font-mono">
                                  {hex}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : null}
                      <PropertiesPanel
                        layer={selectedLayer}
                        onChange={(layerId, patch) =>
                          dispatch({ type: "UPDATE_LAYER", layerId, patch })
                        }
                      />
                    </>
                  ) : null}

                  {activeTab === "photo" ? (
                    <>
                      <DepthTextPanel
                        isMaskPainting={isMaskPainting}
                        maskBrushMode={maskBrushMode}
                        maskBrushSize={maskBrushSize}
                        strokeCount={(history.present.maskStrokes ?? []).length}
                        onTogglePainting={() => setIsMaskPainting((v) => !v)}
                        onChangeBrushMode={setMaskBrushMode}
                        onChangeBrushSize={setMaskBrushSize}
                        onClearMask={() => {
                          if (
                            window.confirm(
                              "Clear the manual subject mask? You can undo this afterwards."
                            )
                          ) {
                            dispatch({ type: "CLEAR_MASK" });
                            setIsMaskPainting(false);
                          }
                        }}
                      />
                      <FiltersPanel
                        filters={
                          history.present.layers.find((l) => l.type === "source-image")
                            ?.filters
                        }
                        sourceUrl={selectedImage.url}
                        onChange={(nextFilters) => {
                          const nextLayers = history.present.layers.map((layer) =>
                            layer.type === "source-image" || layer.isForegroundMask
                              ? { ...layer, filters: nextFilters }
                              : layer
                          );
                          dispatch({
                            type: "REPLACE_DOCUMENT",
                            document: { ...history.present, layers: nextLayers },
                          });
                        }}
                      />
                    </>
                  ) : null}

                  {activeTab === "copy" ? (
                    <SuggestionsPanel
                      brief={brief}
                      variantIdx={variantIdx}
                      textColor={
                        history.present.layers.find((l) => l.type === "headline")
                          ?.fill ?? "#ffffff"
                      }
                      ctaColor={
                        history.present.layers.find((l) => l.type === "cta")
                          ?.backgroundColor &&
                        history.present.layers.find((l) => l.type === "cta")
                          ?.backgroundColor !== "transparent"
                          ? history.present.layers.find((l) => l.type === "cta")
                              ?.backgroundColor
                          : "#14b8a6"
                      }
                      onChangeTextColor={(hex) => {
                        const nextLayers = history.present.layers.map((layer) => {
                          if (layer.locked) return layer;
                          if (
                            layer.type === "brand-text" ||
                            layer.type === "headline" ||
                            layer.type === "supporting-text"
                          ) {
                            return { ...layer, fill: hex };
                          }
                          return layer;
                        });
                        dispatch({
                          type: "REPLACE_DOCUMENT",
                          document: { ...history.present, layers: nextLayers },
                        });
                      }}
                      onChangeCtaColor={(hex) => {
                        const nextLayers = history.present.layers.map((layer) => {
                          if (layer.locked || layer.type !== "cta") return layer;
                          return { ...layer, backgroundColor: hex };
                        });
                        dispatch({
                          type: "REPLACE_DOCUMENT",
                          document: { ...history.present, layers: nextLayers },
                        });
                      }}
                      onChangeBrief={setBrief}
                      onChangeVariantIdx={setVariantIdx}
                      onApplyToCanvas={({
                        brandName,
                        headline,
                        supportingText,
                        cta,
                      }) => {
                        const nextLayers = history.present.layers.map((layer) => {
                          if (layer.locked) return layer;
                          if (layer.type === "brand-text") {
                            return { ...layer, text: brandName };
                          }
                          if (layer.type === "headline") {
                            return { ...layer, text: headline };
                          }
                          if (layer.type === "supporting-text") {
                            return { ...layer, text: supportingText };
                          }
                          if (layer.type === "cta") {
                            return { ...layer, text: cta };
                          }
                          return layer;
                        });
                        dispatch({
                          type: "REPLACE_DOCUMENT",
                          document: { ...history.present, layers: nextLayers },
                        });
                      }}
                    />
                  ) : null}

                  {activeTab === "layers" ? (
                    <>
                      <PropertiesPanel
                        layer={selectedLayer}
                        onChange={(layerId, patch) =>
                          dispatch({ type: "UPDATE_LAYER", layerId, patch })
                        }
                      />
                      <LayerPanel
                        layers={history.present.layers}
                        selectedLayerId={history.selectedLayerId}
                        onSelect={(layerId) =>
                          dispatch({ type: "SELECT_LAYER", layerId })
                        }
                        onToggleVisibility={(layerId) =>
                          dispatch({ type: "TOGGLE_VISIBILITY", layerId })
                        }
                        onToggleLock={(layerId) =>
                          dispatch({ type: "TOGGLE_LOCK", layerId })
                        }
                        onMoveForward={(layerId) =>
                          dispatch({
                            type: "REORDER_LAYER",
                            layerId,
                            direction: "forward",
                          })
                        }
                        onMoveBackward={(layerId) =>
                          dispatch({
                            type: "REORDER_LAYER",
                            layerId,
                            direction: "backward",
                          })
                        }
                        onDuplicate={(layerId) =>
                          dispatch({ type: "DUPLICATE_LAYER", layerId })
                        }
                        onDelete={(layerId) =>
                          dispatch({ type: "DELETE_LAYER", layerId })
                        }
                      />
                    </>
                  ) : null}
                </div>
              </aside>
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
                          openImageInEditor({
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
        <ExportDialog
          open={showExportDialog}
          width={history.present.width}
          height={history.present.height}
          onClose={() => setShowExportDialog(false)}
          onExport={(format: CampaignExportFormat) => {
            if (!imagesReady) {
              toast.error("Please wait for the image to finish loading.");
              return;
            }
            const stage = stageRef.current;
            if (!stage) {
              toast.error("Canvas is not ready yet.");
              return;
            }
            setIsExporting(true);
            void (async () => {
              try {
                // Allow React one frame to hide Transformer/guides before capture.
                await new Promise<void>((r) =>
                  requestAnimationFrame(() => r())
                );
                const { blob, width, height } = await exportStageToBlob({
                  stage,
                  docWidth: history.present.width,
                  docHeight: history.present.height,
                  format,
                });
                const ext = getExportExtension(format);
                downloadBlob(
                  blob,
                  `velora-campaign-${history.present.formatId}-${width}x${height}.${ext}`
                );
                setShowExportDialog(false);
                toast.success(
                  `Exported ${width} × ${height} ${format.toUpperCase()} campaign.`
                );
              } catch {
                toast.error(
                  "Could not export this canvas. Try re-uploading the image."
                );
              } finally {
                setIsExporting(false);
              }
            })();
          }}
        />
      </div>
    </AppShell>
  );
}
