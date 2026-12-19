import type Konva from "konva";

export type CampaignExportFormat = "png" | "jpeg" | "webp";

export function getExportMimeType(format: CampaignExportFormat): string {
  if (format === "jpeg") return "image/jpeg";
  if (format === "webp") return "image/webp";
  return "image/png";
}

export function exportStageToDataUrl(params: {
  stage: Konva.Stage;
  zoom: number;
  format: CampaignExportFormat;
  quality?: number;
}): string {
  const mimeType = getExportMimeType(params.format);
  const pixelRatio = params.zoom > 0 ? 1 / params.zoom : 1;
  return params.stage.toDataURL({
    mimeType,
    quality: params.quality ?? 0.92,
    pixelRatio,
  });
}

export function downloadDataUrl(dataUrl: string, filename: string): void {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}
