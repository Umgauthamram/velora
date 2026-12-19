export const MAX_CAMPAIGN_UPLOAD_BYTES = 4 * 1024 * 1024;
export const MAX_CAMPAIGN_IMAGE_DIMENSION = 8192;
export const MAX_CAMPAIGN_IMAGE_PIXELS = 40_000_000;

export const SUPPORTED_CAMPAIGN_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);

function matchesImageSignature(bytes: Uint8Array, mimeType: string): boolean {
  if (mimeType === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  if (mimeType === "image/jpeg") {
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }
  if (mimeType === "image/webp") {
    return (
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }
  return false;
}

export async function validateAndCreateLocalImageUrl(
  file: File
): Promise<{ ok: true; url: string; width: number; height: number } | { ok: false; error: string }> {
  if (!SUPPORTED_CAMPAIGN_MIME_TYPES.has(file.type)) {
    return {
      ok: false,
      error: "Only PNG, JPEG, and WebP images are supported (no SVG or video).",
    };
  }
  if (file.size <= 0 || file.size > MAX_CAMPAIGN_UPLOAD_BYTES) {
    return {
      ok: false,
      error: "Image must be between 1 byte and 4 MB.",
    };
  }

  const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  if (!matchesImageSignature(header, file.type)) {
    return {
      ok: false,
      error: "File signature does not match a valid PNG, JPEG, or WebP image.",
    };
  }

  const url = URL.createObjectURL(file);
  try {
    const dims = await new Promise<{ width: number; height: number }>(
      (resolve, reject) => {
        const img = new window.Image();
        img.onload = () =>
          resolve({ width: img.naturalWidth, height: img.naturalHeight });
        img.onerror = () => reject(new Error("Could not decode image."));
        img.src = url;
      }
    );

    if (
      dims.width <= 0 ||
      dims.height <= 0 ||
      dims.width > MAX_CAMPAIGN_IMAGE_DIMENSION ||
      dims.height > MAX_CAMPAIGN_IMAGE_DIMENSION ||
      dims.width * dims.height > MAX_CAMPAIGN_IMAGE_PIXELS
    ) {
      URL.revokeObjectURL(url);
      return {
        ok: false,
        error: "Image dimensions exceed supported limits.",
      };
    }

    return { ok: true, url, width: dims.width, height: dims.height };
  } catch {
    URL.revokeObjectURL(url);
    return {
      ok: false,
      error: "The selected file could not be decoded as an image.",
    };
  }
}
