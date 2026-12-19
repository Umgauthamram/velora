import type { ImageCropResult } from "./image-fit.ts";
import type { CampaignMaskStroke } from "./types.ts";

/**
 * Render a masked copy of the (already-filtered) source image onto an offscreen
 * canvas sized to `(frameWidth, frameHeight)`.
 *
 * Uses browser-local Canvas 2D compositing (`destination-in`) so user-painted
 * strokes reveal the foreground subject above typography layers with zero seams
 * and zero external AI calls.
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

  // 1. Build the alpha mask from normalized strokes.
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = w;
  maskCanvas.height = h;
  const maskCtx = maskCanvas.getContext("2d");
  if (!maskCtx) return outCanvas;

  maskCtx.lineCap = "round";
  maskCtx.lineJoin = "round";

  for (const stroke of strokes) {
    if (stroke.points.length < 2) continue;
    const lineWidth = Math.max(2, stroke.radius * w * 2);
    maskCtx.save();
    maskCtx.globalCompositeOperation =
      stroke.mode === "erase" ? "destination-out" : "source-over";
    maskCtx.strokeStyle = "#ffffff";
    maskCtx.fillStyle = "#ffffff";
    maskCtx.lineWidth = lineWidth;

    const x0 = stroke.points[0] * w;
    const y0 = stroke.points[1] * h;
    if (stroke.points.length < 4) {
      maskCtx.beginPath();
      maskCtx.arc(x0, y0, lineWidth / 2, 0, Math.PI * 2);
      maskCtx.fill();
    } else {
      maskCtx.beginPath();
      maskCtx.moveTo(x0, y0);
      for (let i = 2; i < stroke.points.length; i += 2) {
        maskCtx.lineTo(stroke.points[i] * w, stroke.points[i + 1] * h);
      }
      maskCtx.stroke();
    }
    maskCtx.restore();
  }

  // 2. Draw the exact same cropped & filtered image.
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

  // 3. Apply the mask.
  outCtx.globalCompositeOperation = "destination-in";
  outCtx.drawImage(maskCanvas, 0, 0);
  outCtx.globalCompositeOperation = "source-over";

  maskCanvas.width = 0;
  maskCanvas.height = 0;

  return outCanvas;
}
