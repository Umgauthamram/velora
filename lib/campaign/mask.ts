import type { ImageCropResult } from "./image-fit.ts";
import type { CampaignLayer, CampaignMaskStroke } from "./types.ts";

/**
 * Draw normalized source-image mask strokes onto a mask canvas aligned with
 * the document coordinate system.
 */
function paintMaskCanvas(params: {
  width: number;
  height: number;
  sourceX: number;
  sourceY: number;
  sourceWidth: number;
  sourceHeight: number;
  strokes: CampaignMaskStroke[];
}): HTMLCanvasElement {
  const { width, height, sourceX, sourceY, sourceWidth, sourceHeight, strokes } =
    params;
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = Math.max(1, Math.round(width));
  maskCanvas.height = Math.max(1, Math.round(height));
  const ctx = maskCanvas.getContext("2d");
  if (!ctx || strokes.length === 0) return maskCanvas;

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const shorter = Math.min(sourceWidth, sourceHeight);

  for (const stroke of strokes) {
    if (stroke.points.length < 2) continue;
    const lineWidth = Math.max(2, stroke.radius * shorter * 2);
    ctx.save();
    ctx.globalCompositeOperation =
      stroke.mode === "erase" ? "destination-out" : "source-over";
    ctx.strokeStyle = "#ffffff";
    ctx.fillStyle = "#ffffff";
    ctx.lineWidth = lineWidth;

    const x0 = sourceX + stroke.points[0] * sourceWidth;
    const y0 = sourceY + stroke.points[1] * sourceHeight;
    if (stroke.points.length < 4) {
      ctx.beginPath();
      ctx.arc(x0, y0, lineWidth / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      for (let i = 2; i < stroke.points.length; i += 2) {
        ctx.lineTo(
          sourceX + stroke.points[i] * sourceWidth,
          sourceY + stroke.points[i + 1] * sourceHeight
        );
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  return maskCanvas;
}

/**
 * Render a text layer masked by the inverse of the user-painted subject mask.
 *
 * CRITICAL COMPOSITING FIX (Phase 72.4):
 * Instead of drawing a copied photograph on top of overlays/vignettes (which
 * caused a bright halo above the bottle cap), we render the behind-subject
 * text onto an offscreen canvas and punch out (`destination-out`) the painted
 * subject region. The underlying graded photograph, scrims, and vignette stay
 * 100% pixel-identical — zero halos, zero seams, zero doubled images.
 */
export function renderMaskedTextCanvas(params: {
  docWidth: number;
  docHeight: number;
  sourceLayer: { x: number; y: number; width: number; height: number };
  textLayer: CampaignLayer;
  strokes: CampaignMaskStroke[];
}): HTMLCanvasElement {
  const { docWidth, docHeight, sourceLayer, textLayer, strokes } = params;
  const w = Math.max(1, Math.round(docWidth));
  const h = Math.max(1, Math.round(docHeight));

  const outCanvas = document.createElement("canvas");
  outCanvas.width = w;
  outCanvas.height = h;
  const ctx = outCanvas.getContext("2d");
  if (!ctx) return outCanvas;

  // 1. Render text layer onto clean offscreen canvas at document coordinates.
  const rawText = textLayer.text ?? "";
  const text =
    textLayer.textTransform === "uppercase"
      ? rawText.toUpperCase()
      : textLayer.textTransform === "lowercase"
        ? rawText.toLowerCase()
        : rawText;

  const fontSize = textLayer.fontSize ?? 32;
  const fontStyle = textLayer.fontStyle === "italic" ? "italic" : "normal";
  const fontWeight = textLayer.fontWeight ?? "400";
  const fontFamily = textLayer.fontFamily ?? "Inter, sans-serif";
  const lineHeight = (textLayer.lineHeight ?? 1.18) * fontSize;
  const letterSpacing = textLayer.letterSpacing ?? 0;
  const align = textLayer.align ?? "left";

  ctx.save();
  ctx.globalAlpha = textLayer.opacity ?? 1;
  ctx.translate(textLayer.x, textLayer.y);
  if (textLayer.rotation) {
    ctx.rotate((textLayer.rotation * Math.PI) / 180);
  }
  ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`;
  ctx.fillStyle = textLayer.fill ?? "#ffffff";
  ctx.textBaseline = "top";

  // Simple word-wrap matching box width
  const lines = wrapTextWithTracking(ctx, text, textLayer.width, letterSpacing);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineWidth = measureTrackedText(ctx, line, letterSpacing);
    let drawX = 0;
    if (align === "center") {
      drawX = (textLayer.width - lineWidth) / 2;
    } else if (align === "right") {
      drawX = textLayer.width - lineWidth;
    }
    const drawY = i * lineHeight;

    if (textLayer.shadowColor && (textLayer.shadowOpacity ?? 0) > 0) {
      ctx.shadowColor = textLayer.shadowColor;
      ctx.shadowBlur = textLayer.shadowBlur ?? 0;
      ctx.shadowOffsetY = textLayer.shadowOffsetY ?? 0;
    }

    drawTrackedText(
      ctx,
      line,
      drawX,
      drawY,
      letterSpacing,
      textLayer.stroke,
      textLayer.strokeWidth ?? 0
    );
  }
  ctx.restore();

  // 2. Punch out the user-painted subject region so text appears behind it.
  if (strokes.length > 0) {
    const maskCanvas = paintMaskCanvas({
      width: w,
      height: h,
      sourceX: sourceLayer.x,
      sourceY: sourceLayer.y,
      sourceWidth: sourceLayer.width,
      sourceHeight: sourceLayer.height,
      strokes,
    });
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.drawImage(maskCanvas, 0, 0);
    ctx.restore();
    maskCanvas.width = 0;
    maskCanvas.height = 0;
  }

  return outCanvas;
}

function measureTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  letterSpacing: number
): number {
  if (!text) return 0;
  const base = ctx.measureText(text).width;
  if (!letterSpacing) return base;
  return base + Math.max(0, text.length - 1) * letterSpacing;
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  letterSpacing: number,
  stroke?: string,
  strokeWidth = 0
): void {
  if (!letterSpacing) {
    if (stroke && strokeWidth > 0) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = strokeWidth;
      ctx.strokeText(text, x, y);
    }
    ctx.fillText(text, x, y);
    return;
  }

  let cursor = x;
  for (const ch of text) {
    if (stroke && strokeWidth > 0) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = strokeWidth;
      ctx.strokeText(ch, cursor, y);
    }
    ctx.fillText(ch, cursor, y);
    cursor += ctx.measureText(ch).width + letterSpacing;
  }
}

function wrapTextWithTracking(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  letterSpacing: number
): string[] {
  const paragraphs = text.split("\n");
  const lines: string[] = [];
  for (const para of paragraphs) {
    const words = para.split(" ");
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (current && measureTrackedText(ctx, candidate, letterSpacing) > maxWidth) {
        lines.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current || para === "") {
      lines.push(current);
    }
  }
  return lines;
}

/**
 * Legacy helper retained for any callers; prefer `renderMaskedTextCanvas`.
 */
export function renderMaskedForegroundCanvas(params: {
  image: HTMLImageElement | HTMLCanvasElement;
  crop: ImageCropResult;
  frameWidth: number;
  frameHeight: number;
  flipX?: boolean;
  strokes: CampaignMaskStroke[];
}): HTMLCanvasElement {
  const { image, crop, flipX, strokes } = params;
  const w = Math.max(1, Math.round(params.frameWidth));
  const h = Math.max(1, Math.round(params.frameHeight));
  const outCanvas = document.createElement("canvas");
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext("2d");
  if (!outCtx || strokes.length === 0) return outCanvas;

  const maskCanvas = paintMaskCanvas({
    width: w,
    height: h,
    sourceX: 0,
    sourceY: 0,
    sourceWidth: w,
    sourceHeight: h,
    strokes,
  });

  outCtx.save();
  if (flipX) {
    outCtx.translate(crop.drawX + crop.drawWidth, crop.drawY);
    outCtx.scale(-1, 1);
    outCtx.drawImage(
      image,
      crop.cropX,
      crop.cropY,
      crop.cropWidth,
      crop.cropHeight,
      0,
      0,
      crop.drawWidth,
      crop.drawHeight
    );
  } else {
    outCtx.drawImage(
      image,
      crop.cropX,
      crop.cropY,
      crop.cropWidth,
      crop.cropHeight,
      crop.drawX,
      crop.drawY,
      crop.drawWidth,
      crop.drawHeight
    );
  }
  outCtx.restore();
  outCtx.globalCompositeOperation = "destination-in";
  outCtx.drawImage(maskCanvas, 0, 0);
  maskCanvas.width = 0;
  maskCanvas.height = 0;
  return outCanvas;
}
