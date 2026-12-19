import { describe, expect, it } from "vitest";
import {
  getExactExportDimensions,
  getExportExtension,
  getExportMimeType,
  parsePngDimensions,
} from "../lib/campaign/export.ts";
import {
  campaignHistoryReducer,
  createDefaultCampaignDocument,
  createInitialHistoryState,
  MAX_CAMPAIGN_HISTORY,
} from "../lib/campaign/history.ts";
import { extractPaletteFromPixels } from "../lib/campaign/palette.ts";
import { generateCampaignRecommendations } from "../lib/campaign/recommendations.ts";
import {
  buildTemplateDocument,
  reflowDocumentToFormat,
} from "../lib/campaign/templates.ts";
import { DEFAULT_CAMPAIGN_FORMATS } from "../lib/campaign/types.ts";

describe("Campaign Studio core logic", () => {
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
    ).toBe("Your signature. Your scent.");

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

  it("builds templates and preserves text when reflowing formats", () => {
    const square = DEFAULT_CAMPAIGN_FORMATS.find((f) => f.id === "square")!;
    const story = DEFAULT_CAMPAIGN_FORMATS.find((f) => f.id === "story")!;

    const doc = buildTemplateDocument(
      "modern-magazine",
      square,
      "/api/campaign/assets/test-2"
    );
    const edited = {
      ...doc,
      layers: doc.layers.map((l) =>
        l.id === "headline-1" ? { ...l, text: "Custom Launch" } : l
      ),
    };

    const reflowed = reflowDocumentToFormat(edited, story);
    expect(reflowed.width).toBe(1080);
    expect(reflowed.height).toBe(1920);
    expect(
      reflowed.layers.find((l) => l.id === "headline-1")?.text
    ).toBe("Custom Launch");
  });

  it("extracts distinct dominant colours and ignores transparent pixels", () => {
    const pixels = new Uint8ClampedArray([
      255, 0, 0, 255,
      255, 0, 0, 255,
      0, 0, 0, 0, // transparent
      20, 184, 166, 255,
    ]);
    const palette = extractPaletteFromPixels(pixels, 5);
    expect(palette.length).toBe(2);
    expect(palette[0]).toBe("#ff0000");
    expect(palette[1]).toBe("#14b8a6");
  });

  it("generates contextual campaign recommendations", () => {
    const rec = generateCampaignRecommendations({
      brandName: "NOIR",
      productType: "Luxury perfume",
      audience: "Young professionals",
      goal: "launch",
      tone: "premium",
      platform: "instagram",
    });
    expect(rec.headline.length).toBeGreaterThan(0);
    expect(rec.cta).toBe("Shop the launch");
    expect(rec.recommendedTemplateId).toBe("luxury-editorial");
  });

  it("maps export formats to MIME types", () => {
    expect(getExportMimeType("png")).toBe("image/png");
    expect(getExportMimeType("jpeg")).toBe("image/jpeg");
    expect(getExportMimeType("webp")).toBe("image/webp");
    expect(getExportExtension("jpeg")).toBe("jpg");
    expect(getExportExtension("png")).toBe("png");
  });

  it("computes exact integer export dimensions and parses PNG headers", () => {
    for (const fmt of DEFAULT_CAMPAIGN_FORMATS) {
      const dims = getExactExportDimensions(fmt.width, fmt.height);
      expect(dims.width).toBe(fmt.width);
      expect(dims.height).toBe(fmt.height);

      // Build minimal 24-byte PNG header with big-endian width & height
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
