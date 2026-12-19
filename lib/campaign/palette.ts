function toHex(n: number): string {
  return Math.max(0, Math.min(255, Math.round(n)))
    .toString(16)
    .padStart(2, "0");
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function colorDistance(
  a: [number, number, number],
  b: [number, number, number]
): number {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

export function extractPaletteFromPixels(
  rgba: Uint8ClampedArray,
  maxColors = 5
): string[] {
  const buckets = new Map<
    string,
    { rSum: number; gSum: number; bSum: number; count: number }
  >();

  for (let i = 0; i < rgba.length; i += 4) {
    const a = rgba[i + 3];
    if (a < 128) continue;
    const r = rgba[i];
    const g = rgba[i + 1];
    const b = rgba[i + 2];
    const key = `${r >> 4}-${g >> 4}-${b >> 4}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.rSum += r;
      existing.gSum += g;
      existing.bSum += b;
      existing.count += 1;
    } else {
      buckets.set(key, { rSum: r, gSum: g, bSum: b, count: 1 });
    }
  }

  const sorted = Array.from(buckets.values()).sort((a, b) => b.count - a.count);
  const chosen: Array<[number, number, number]> = [];

  for (const bucket of sorted) {
    const rgb: [number, number, number] = [
      bucket.rSum / bucket.count,
      bucket.gSum / bucket.count,
      bucket.bSum / bucket.count,
    ];
    const tooClose = chosen.some((c) => colorDistance(c, rgb) < 42);
    if (!tooClose) {
      chosen.push(rgb);
      if (chosen.length >= maxColors) break;
    }
  }

  return chosen.map(([r, g, b]) => rgbToHex(r, g, b));
}

export async function extractPaletteFromImageUrl(
  url: string,
  maxColors = 5
): Promise<string[]> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new window.Image();
    el.crossOrigin = "anonymous";
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Could not load image for palette."));
    el.src = url;
  });

  const maxDim = 64;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight, 1));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return [];
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  return extractPaletteFromPixels(data, maxColors);
}
