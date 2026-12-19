import type { ImageFitMode } from "./types.ts";

export interface ImageCropResult {
  cropX: number;
  cropY: number;
  cropWidth: number;
  cropHeight: number;
  drawX: number;
  drawY: number;
  drawWidth: number;
  drawHeight: number;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0.5;
  return Math.max(0, Math.min(1, value));
}

/**
 * Compute proportional, distortion-free crop and draw coordinates for an image
 * inside a target frame.
 *
 * - `fill`: covers the entire frame while preserving the image's natural aspect
 *   ratio, cropping overflow symmetrically or around `(focalX, focalY)`.
 * - `fit`: shows the entire image centered inside the frame with no stretching.
 * - `original`: starts proportional to natural dimensions, constrained inside
 *   the frame so oversized images never overflow.
 */
export function computeImageCrop(params: {
  frameWidth: number;
  frameHeight: number;
  naturalWidth: number;
  naturalHeight: number;
  fitMode?: ImageFitMode;
  imageZoom?: number;
  focalX?: number;
  focalY?: number;
}): ImageCropResult {
  const frameW = Math.max(1, params.frameWidth);
  const frameH = Math.max(1, params.frameHeight);
  const natW = Math.max(1, params.naturalWidth);
  const natH = Math.max(1, params.naturalHeight);
  const fitMode: ImageFitMode = params.fitMode ?? "fit";
  const zoom = Math.max(1, Math.min(4, params.imageZoom ?? 1));
  const focalX = clamp01(params.focalX ?? 0.5);
  const focalY = clamp01(params.focalY ?? 0.5);

  const frameAspect = frameW / frameH;
  const natAspect = natW / natH;

  if (fitMode === "fill") {
    let baseCropW = natW;
    let baseCropH = natH;
    if (natAspect > frameAspect) {
      // Source is wider than frame -> crop horizontally
      baseCropW = natH * frameAspect;
    } else {
      // Source is taller than frame -> crop vertically
      baseCropH = natW / frameAspect;
    }

    const cropWidth = baseCropW / zoom;
    const cropHeight = baseCropH / zoom;
    const maxOffsetX = Math.max(0, natW - cropWidth);
    const maxOffsetY = Math.max(0, natH - cropHeight);
    const cropX = maxOffsetX * focalX;
    const cropY = maxOffsetY * focalY;

    return {
      cropX,
      cropY,
      cropWidth,
      cropHeight,
      drawX: 0,
      drawY: 0,
      drawWidth: frameW,
      drawHeight: frameH,
    };
  }

  // `fit` or `original`: preserve full image aspect ratio inside frame
  let drawWidth = frameW;
  let drawHeight = frameH;

  if (fitMode === "original") {
    const scale = Math.min(1, frameW / natW, frameH / natH);
    drawWidth = natW * scale;
    drawHeight = natH * scale;
  } else {
    if (natAspect > frameAspect) {
      drawWidth = frameW;
      drawHeight = frameW / natAspect;
    } else {
      drawHeight = frameH;
      drawWidth = frameH * natAspect;
    }
  }

  // Support optional zoom-in crop inside fit box when zoom > 1
  const cropWidth = natW / zoom;
  const cropHeight = natH / zoom;
  const cropX = Math.max(0, natW - cropWidth) * focalX;
  const cropY = Math.max(0, natH - cropHeight) * focalY;

  const drawX = (frameW - drawWidth) / 2;
  const drawY = (frameH - drawHeight) / 2;

  return {
    cropX,
    cropY,
    cropWidth,
    cropHeight,
    drawX,
    drawY,
    drawWidth,
    drawHeight,
  };
}

/**
 * Compute a centered bounding box that preserves `naturalW / naturalH`
 * within `(maxW, maxH)`.
 */
export function fitBoxToAspect(
  maxW: number,
  maxH: number,
  naturalW: number,
  naturalH: number
): { width: number; height: number } {
  const safeNatW = Math.max(1, naturalW);
  const safeNatH = Math.max(1, naturalH);
  const scale = Math.min(maxW / safeNatW, maxH / safeNatH);
  return {
    width: Math.max(1, Math.round(safeNatW * scale)),
    height: Math.max(1, Math.round(safeNatH * scale)),
  };
}
