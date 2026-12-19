export interface TextFitResult {
  fontSize: number;
  estimatedLines: number;
  estimatedHeight: number;
  wasShrunk: boolean;
}

/**
 * Compute a safe, non-clipping font size and estimated wrapped height for a
 * text layer. Never silently drops words.
 */
export function fitTextToBox(params: {
  text: string;
  fontSize: number;
  maxWidth: number;
  maxHeight: number;
  lineHeight?: number;
  letterSpacing?: number;
  minFontSize?: number;
}): TextFitResult {
  const {
    text,
    maxWidth,
    maxHeight,
    lineHeight = 1.18,
    letterSpacing = 0,
    minFontSize = 14,
  } = params;

  const clean = text.trim();
  if (!clean) {
    return {
      fontSize: params.fontSize,
      estimatedLines: 1,
      estimatedHeight: Math.ceil(params.fontSize * lineHeight),
      wasShrunk: false,
    };
  }

  let fontSize = Math.max(minFontSize, params.fontSize);
  const estimateLines = (size: number): number => {
    // Average glyph width factor slightly wider for tracked uppercase headlines.
    const avgCharW = Math.max(1, size * 0.56 + Math.max(0, letterSpacing));
    const maxCharsPerLine = Math.max(1, Math.floor(maxWidth / avgCharW));
    let lines = 0;
    for (const para of clean.split("\n")) {
      const words = para.split(/\s+/).filter(Boolean);
      if (words.length === 0) {
        lines += 1;
        continue;
      }
      let currentLen = 0;
      lines += 1;
      for (const word of words) {
        const wLen = word.length;
        if (currentLen === 0) {
          if (wLen > maxCharsPerLine) {
            lines += Math.floor((wLen - 1) / maxCharsPerLine);
            currentLen = ((wLen - 1) % maxCharsPerLine) + 1;
          } else {
            currentLen = wLen;
          }
        } else if (currentLen + 1 + wLen <= maxCharsPerLine) {
          currentLen += 1 + wLen;
        } else {
          lines += 1;
          if (wLen > maxCharsPerLine) {
            lines += Math.floor((wLen - 1) / maxCharsPerLine);
            currentLen = ((wLen - 1) % maxCharsPerLine) + 1;
          } else {
            currentLen = wLen;
          }
        }
      }
    }
    return Math.max(1, lines);
  };

  let lines = estimateLines(fontSize);
  let estimatedHeight = Math.ceil(lines * fontSize * lineHeight);

  while (estimatedHeight > maxHeight && fontSize > minFontSize) {
    fontSize = Math.max(minFontSize, Math.round(fontSize * 0.92));
    lines = estimateLines(fontSize);
    estimatedHeight = Math.ceil(lines * fontSize * lineHeight);
    if (fontSize === minFontSize) break;
  }

  return {
    fontSize,
    estimatedLines: lines,
    estimatedHeight,
    wasShrunk: fontSize < params.fontSize,
  };
}
