import type Konva from "konva";

export type CampaignExportFormat = "png" | "jpeg" | "webp";

export function getExportMimeType(format: CampaignExportFormat): string {
  if (format === "jpeg") return "image/jpeg";
  if (format === "webp") return "image/webp";
  return "image/png";
}

export function getExportExtension(format: CampaignExportFormat): string {
  if (format === "jpeg") return "jpg";
  return format;
}

/**
 * Compute exact integer output dimensions for a document export.
 * Never depends on viewport zoom or devicePixelRatio.
 */
export function getExactExportDimensions(
  docWidth: number,
  docHeight: number
): { width: number; height: number } {
  const width = Math.max(1, Math.round(docWidth));
  const height = Math.max(1, Math.round(docHeight));
  return { width, height };
}

/**
 * Parse width and height from a PNG IHDR chunk (bytes 16..24, big-endian).
 * Useful for verifying exported PNG files in automated tests.
 */
export function parsePngDimensions(
  bytes: Uint8Array
): { width: number; height: number } | null {
  if (bytes.length < 24) return null;
  // Verify PNG signature
  if (
    bytes[0] !== 0x89 ||
    bytes[1] !== 0x50 ||
    bytes[2] !== 0x4e ||
    bytes[3] !== 0x47 ||
    bytes[4] !== 0x0d ||
    bytes[5] !== 0x0a ||
    bytes[6] !== 0x1a ||
    bytes[7] !== 0x0a
  ) {
    return null;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const width = view.getUint32(16, false);
  const height = view.getUint32(20, false);
  return { width, height };
}

/**
 * Wait for document fonts (if supported) before rendering export artwork.
 */
async function waitForFontsReady(): Promise<void> {
  if (
    typeof document !== "undefined" &&
    "fonts" in document &&
    document.fonts?.ready
  ) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if fonts API rejects
    }
  }
}

/**
 * Export a Konva stage at exact integer document coordinates to a Blob.
 *
 * Root cause fix for the 1079×1079 / 1079×1919 bug:
 * Previously, `stage.toDataURL({ pixelRatio: 1 / zoom })` scaled the
 * rounded/truncated zoomed preview canvas back up, losing 1px at non-integer
 * zoom ratios (e.g. 1080 * 0.48 = 518.4).
 *
 * Now we temporarily switch the stage to exact (docWidth, docHeight) with
 * scale (1, 1), render with `pixelRatio: 1` (independent of DPR and zoom),
 * copy onto an exact-size offscreen canvas, restore the preview stage
 * immediately, and encode via `canvas.toBlob()`.
 */
export async function exportStageToBlob(params: {
  stage: Konva.Stage;
  docWidth: number;
  docHeight: number;
  format: CampaignExportFormat;
  quality?: number;
}): Promise<{ blob: Blob; width: number; height: number }> {
  const { stage, format } = params;
  const { width, height } = getExactExportDimensions(
    params.docWidth,
    params.docHeight
  );
  const mimeType = getExportMimeType(format);
  const quality = params.quality ?? 0.92;

  await waitForFontsReady();

  // Save current preview transform/dimensions so we can restore exactly.
  const prevWidth = stage.width();
  const prevHeight = stage.height();
  const prevScaleX = stage.scaleX();
  const prevScaleY = stage.scaleY();
  const prevX = stage.x();
  const prevY = stage.y();

  // Hide any Transformer or non-export guide nodes during capture.
  const hiddenNodes: Konva.Node[] = [];
  for (const node of stage.find(".export-exclude, Transformer")) {
    if (node.visible()) {
      node.visible(false);
      hiddenNodes.push(node);
    }
  }

  let sourceCanvas: HTMLCanvasElement;
  try {
    stage.position({ x: 0, y: 0 });
    stage.scale({ x: 1, y: 1 });
    stage.size({ width, height });
    stage.batchDraw();
    stage.draw();

    sourceCanvas = stage.toCanvas({
      x: 0,
      y: 0,
      width,
      height,
      pixelRatio: 1,
    });
  } finally {
    // Always restore preview stage and hidden editor overlays.
    for (const node of hiddenNodes) {
      node.visible(true);
    }
    stage.position({ x: prevX, y: prevY });
    stage.scale({ x: prevScaleX, y: prevScaleY });
    stage.size({ width: prevWidth, height: prevHeight });
    stage.batchDraw();
  }

  // Guarantee exact integer dimensions on the final output canvas.
  const outputCanvas = document.createElement("canvas");
  outputCanvas.width = width;
  outputCanvas.height = height;
  const ctx = outputCanvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not initialize export canvas context.");
  }
  ctx.drawImage(sourceCanvas, 0, 0, width, height);

  const blob = await new Promise<Blob>((resolve, reject) => {
    outputCanvas.toBlob(
      (result) => {
        if (result) {
          resolve(result);
        } else {
          reject(new Error("Canvas export returned an empty blob."));
        }
      },
      mimeType,
      quality
    );
  });

  // Release canvas memory eagerly.
  outputCanvas.width = 0;
  outputCanvas.height = 0;
  sourceCanvas.width = 0;
  sourceCanvas.height = 0;

  return { blob, width, height };
}

/**
 * Legacy helper kept for compatibility; prefers exact dimensions when provided.
 */
export function exportStageToDataUrl(params: {
  stage: Konva.Stage;
  zoom: number;
  format: CampaignExportFormat;
  quality?: number;
  docWidth?: number;
  docHeight?: number;
}): string {
  const mimeType = getExportMimeType(params.format);
  if (params.docWidth && params.docHeight) {
    const { width, height } = getExactExportDimensions(
      params.docWidth,
      params.docHeight
    );
    const prevWidth = params.stage.width();
    const prevHeight = params.stage.height();
    const prevScaleX = params.stage.scaleX();
    const prevScaleY = params.stage.scaleY();
    try {
      params.stage.scale({ x: 1, y: 1 });
      params.stage.size({ width, height });
      params.stage.draw();
      return params.stage.toDataURL({
        x: 0,
        y: 0,
        width,
        height,
        mimeType,
        quality: params.quality ?? 0.92,
        pixelRatio: 1,
      });
    } finally {
      params.stage.scale({ x: prevScaleX, y: prevScaleY });
      params.stage.size({ width: prevWidth, height: prevHeight });
      params.stage.batchDraw();
    }
  }
  const pixelRatio = params.zoom > 0 ? 1 / params.zoom : 1;
  return params.stage.toDataURL({
    mimeType,
    quality: params.quality ?? 0.92,
    pixelRatio,
  });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Defer revocation slightly so the browser starts the download cleanly.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadDataUrl(dataUrl: string, filename: string): void {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}
