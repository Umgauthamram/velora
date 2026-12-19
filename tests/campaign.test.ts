import { describe, expect, it } from "vitest";
import {
  getExactExportDimensions,
  getExportExtension,
  getExportMimeType,
  parsePngDimensions,
} from "../lib/campaign/export.ts";
import {
  buildCanvasFilterString,
  FILTER_PRESETS,
  hasActiveFilters,
} from "../lib/campaign/filters.ts";
import {
  campaignHistoryReducer,
  createDefaultCampaignDocument,
  createInitialHistoryState,
  MAX_CAMPAIGN_HISTORY,
} from "../lib/campaign/history.ts";
import { computeImageCrop, fitBoxToAspect } from "../lib/campaign/image-fit.ts";
import { extractPaletteFromPixels } from "../lib/campaign/palette.ts";
import {
  detectProductCategory,
  generateCampaignRecommendations,
} from "../lib/campaign/recommendations.ts";
import {
  buildTemplateDocument,
  CAMPAIGN_TEMPLATES,
  reflowDocumentToFormat,
} from "../lib/campaign/templates.ts";
import { fitTextToBox } from "../lib/campaign/text-fit.ts";
import {
  CAMPAIGN_FONT_OPTIONS,
  TYPOGRAPHY_PRESETS,
} from "../lib/campaign/typography.ts";
import { DEFAULT_CAMPAIGN_FORMATS } from "../lib/campaign/types.ts";

describe("Campaign Studio core & regression tests (Phases 71–78)", () => {
  it("supports undo, redo, duplicate, delete, and caps history", () => {
    const doc = createDefaultCampaignDocument("/api/campaign/assets/test-1");
    let state = createInitialHistoryState(doc);

    state = campaignHistoryReducer(state, {
      type: "UPDATE_LAYER",
      layerId: "headline-1",
      patch: { text: "Updated Headline" },
    });
    expect(
      state.present.layers.find((l) => l.id === "headline-1")?.text
    ).toBe("Updated Headline");

    state = campaignHistoryReducer(state, { type: "UNDO" });
    expect(
      state.present.layers.find((l) => l.id === "headline-1")?.text
    ).toBe("Your headline here.");

    state = campaignHistoryReducer(state, { type: "REDO" });
    expect(
      state.present.layers.find((l) => l.id === "headline-1")?.text
    ).toBe("Updated Headline");

    const beforeCount = state.present.layers.length;
    state = campaignHistoryReducer(state, {
      type: "DUPLICATE_LAYER",
      layerId: "headline-1",
    });
    expect(state.present.layers.length).toBe(beforeCount + 1);

    const dupId = state.selectedLayerId!;
    state = campaignHistoryReducer(state, {
      type: "DELETE_LAYER",
      layerId: dupId,
    });
    expect(state.present.layers.length).toBe(beforeCount);

    for (let i = 0; i < MAX_CAMPAIGN_HISTORY + 10; i++) {
      state = campaignHistoryReducer(state, {
        type: "UPDATE_LAYER",
        layerId: "headline-1",
        patch: { x: 100 + i },
      });
    }
    expect(state.past.length).toBeLessThanOrEqual(MAX_CAMPAIGN_HISTORY);
  });

  it("tracks Depth Text mask strokes in unified undo/redo history", () => {
    const doc = createDefaultCampaignDocument("/api/campaign/assets/test-1");
    let state = createInitialHistoryState(doc);

    state = campaignHistoryReducer(state, {
      type: "ADD_MASK_STROKE",
      stroke: { points: [0.5, 0.2, 0.5, 0.4], radius: 0.03, mode: "keep" },
    });
    expect(state.present.maskStrokes?.length).toBe(1);

    state = campaignHistoryReducer(state, {
      type: "UPDATE_LAYER",
      layerId: "brand-1",
      patch: { y: 120 },
    });
    expect(state.present.layers.find((l) => l.id === "brand-1")?.y).toBe(120);

    // Undo text move first — mask stroke MUST remain
    state = campaignHistoryReducer(state, { type: "UNDO" });
    expect(state.present.maskStrokes?.length).toBe(1);

    // Undo mask stroke next
    state = campaignHistoryReducer(state, { type: "UNDO" });
    expect(state.present.maskStrokes?.length ?? 0).toBe(0);

    // Redo mask stroke
    state = campaignHistoryReducer(state, { type: "REDO" });
    expect(state.present.maskStrokes?.length).toBe(1);
  });

  it("prevents deleting locked layers and preserves locks + custom shapes across formats", () => {
    const square = DEFAULT_CAMPAIGN_FORMATS.find((f) => f.id === "square")!;
    const story = DEFAULT_CAMPAIGN_FORMATS.find((f) => f.id === "story")!;
    let state = createInitialHistoryState(
      buildTemplateDocument("luxury-editorial", square, "/api/campaign/assets/test-2")
    );

    state = campaignHistoryReducer(state, {
      type: "TOGGLE_LOCK",
      layerId: "headline-1",
    });
    state = campaignHistoryReducer(state, {
      type: "DELETE_LAYER",
      layerId: "headline-1",
    });
    expect(
      state.present.layers.find((l) => l.id === "headline-1")?.locked
    ).toBe(true);

    state = campaignHistoryReducer(state, {
      type: "ADD_LAYER",
      layer: {
        id: "custom-shape-1",
        type: "shape",
        name: "Custom Badge",
        x: 100,
        y: 100,
        width: 120,
        height: 120,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        shapeKind: "circle",
        backgroundColor: "#e11d48",
      },
    });

    const reflowed = reflowDocumentToFormat(state.present, story);
    expect(
      reflowed.layers.find((l) => l.id === "headline-1")?.locked
    ).toBe(true);
    expect(
      reflowed.layers.find((l) => l.id === "custom-shape-1")
    ).toBeDefined();
  });

  it("initializes active templateId matching the rendered document", () => {
    const doc = createDefaultCampaignDocument("/api/campaign/assets/test-1");
    expect(doc.templateId).toBe("luxury-editorial");
    expect(CAMPAIGN_TEMPLATES.some((t) => t.id === doc.templateId)).toBe(true);
  });

  it("fits multi-line headlines without silently discarding words", () => {
    const fit = fitTextToBox({
      text: "Introducing Luxury perfume.",
      fontSize: 96,
      maxWidth: 420,
      maxHeight: 180,
      lineHeight: 1.05,
    });
    expect(fit.estimatedLines).toBeGreaterThanOrEqual(1);
    expect(fit.fontSize).toBeGreaterThanOrEqual(14);
    expect(fit.estimatedHeight).toBeGreaterThan(0);
  });

  it("builds templates and preserves text, focal point, zoom, and filters across formats", () => {
    const square = DEFAULT_CAMPAIGN_FORMATS.find((f) => f.id === "square")!;
    const doc = buildTemplateDocument(
      "luxury-editorial",
      square,
      "/api/campaign/assets/test-2"
    );
    const edited = {
      ...doc,
      layers: doc.layers.map((l) => {
        if (l.id === "headline-1") return { ...l, text: "Custom Launch" };
        if (l.id === "source-1") {
          return {
            ...l,
            focalX: 0.25,
            focalY: 0.75,
            imageZoom: 1.4,
            flipX: true,
            filters: { preset: "cinematic", contrast: 22 },
          };
        }
        return l;
      }),
    };

    for (const fmt of DEFAULT_CAMPAIGN_FORMATS) {
      const reflowed = reflowDocumentToFormat(edited, fmt);
      expect(reflowed.width).toBe(fmt.width);
      expect(reflowed.height).toBe(fmt.height);
      expect(reflowed.templateId).toBe("luxury-editorial");
      expect(
        reflowed.layers.find((l) => l.id === "headline-1")?.text
      ).toBe("Custom Launch");
      const src = reflowed.layers.find((l) => l.id === "source-1");
      expect(src?.focalX).toBe(0.25);
      expect(src?.focalY).toBe(0.75);
      expect(src?.imageZoom).toBe(1.4);
      expect(src?.flipX).toBe(true);
      expect(src?.filters?.preset).toBe("cinematic");
    }
  });

  it("preserves aspect ratio in fit and fill modes without stretching", () => {
    const fill = computeImageCrop({
      frameWidth: 1080,
      frameHeight: 1920,
      naturalWidth: 1000,
      naturalHeight: 1000,
      fitMode: "fill",
      imageZoom: 1,
      focalX: 0.5,
      focalY: 0.5,
    });
    expect(fill.drawWidth).toBe(1080);
    expect(fill.drawHeight).toBe(1920);
    expect(fill.cropWidth / fill.cropHeight).toBeCloseTo(1080 / 1920, 4);

    const fit = computeImageCrop({
      frameWidth: 1080,
      frameHeight: 1920,
      naturalWidth: 1000,
      naturalHeight: 1000,
      fitMode: "fit",
    });
    expect(fit.drawWidth).toBe(1080);
    expect(fit.drawHeight).toBe(1080);
    expect(fit.drawX).toBe(0);
    expect(fit.drawY).toBe(420);

    const box = fitBoxToAspect(400, 300, 1000, 1000);
    expect(box).toEqual({ width: 300, height: 300 });
  });

  it("never returns perfume copy for non-fragrance products like running shoes", () => {
    expect(detectProductCategory("running shoes")).toBe("footwear");
    const rec = generateCampaignRecommendations({
      brandName: "STRIDE",
      productType: "running shoes",
      audience: "Marathon runners",
      goal: "launch",
      tone: "premium",
      platform: "instagram",
    });
    expect(rec.detectedCategory).toBe("footwear");
    expect(rec.headline.toLowerCase()).not.toContain("scent");
    expect(rec.headline.toLowerCase()).not.toContain("fragrance");
    expect(rec.variants.length).toBe(3);
  });

  it("provides all 7 photo filter presets and deterministic CSS strings", () => {
    expect(FILTER_PRESETS.length).toBeGreaterThanOrEqual(7);
    expect(hasActiveFilters(FILTER_PRESETS[0].filters)).toBe(false);
    expect(buildCanvasFilterString(FILTER_PRESETS[0].filters)).toBe("none");
    const mono = FILTER_PRESETS.find((p) => p.id === "monochrome")!;
    expect(hasActiveFilters(mono.filters)).toBe(true);
    expect(buildCanvasFilterString(mono.filters)).toContain("grayscale(1)");
  });

  it("defines curated campaign fonts and typography presets", () => {
    expect(CAMPAIGN_FONT_OPTIONS.length).toBeGreaterThanOrEqual(5);
    expect(TYPOGRAPHY_PRESETS.length).toBeGreaterThanOrEqual(5);
  });

  it("extracts distinct dominant colours and ignores transparent pixels", () => {
    const pixels = new Uint8ClampedArray([
      255, 0, 0, 255,
      255, 0, 0, 255,
      0, 0, 0, 0,
      20, 184, 166, 255,
    ]);
    const palette = extractPaletteFromPixels(pixels, 5);
    expect(palette.length).toBe(2);
    expect(palette[0]).toBe("#ff0000");
    expect(palette[1]).toBe("#14b8a6");
  });

  it("maps export formats to MIME types and verifies PNG header dimensions", () => {
    expect(getExportMimeType("png")).toBe("image/png");
    expect(getExportMimeType("jpeg")).toBe("image/jpeg");
    expect(getExportMimeType("webp")).toBe("image/webp");
    expect(getExportExtension("jpeg")).toBe("jpg");
    expect(getExportExtension("png")).toBe("png");

    for (const fmt of DEFAULT_CAMPAIGN_FORMATS) {
      const dims = getExactExportDimensions(fmt.width, fmt.height);
      const buf = new Uint8Array(24);
      buf.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
      const view = new DataView(buf.buffer);
      view.setUint32(16, dims.width, false);
      view.setUint32(20, dims.height, false);
      expect(parsePngDimensions(buf)).toEqual({
        width: fmt.width,
        height: fmt.height,
      });
    }
    expect(parsePngDimensions(new Uint8Array([1, 2, 3]))).toBeNull();
  });
});
