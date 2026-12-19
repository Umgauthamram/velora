"use client";

import type Konva from "konva";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Circle,
  Group,
  Image as KonvaImage,
  Layer,
  Line,
  Rect,
  Stage,
  Text,
  Transformer,
} from "react-konva";
import {
  getFilterSignature,
  hasActiveFilters,
  renderFilteredImageCanvas,
} from "../../lib/campaign/filters.ts";
import { computeImageCrop } from "../../lib/campaign/image-fit.ts";
import { renderMaskedTextCanvas } from "../../lib/campaign/mask.ts";
import { fitTextToBox } from "../../lib/campaign/text-fit.ts";
import type {
  CampaignDocument,
  CampaignLayer,
  CampaignMaskStroke,
} from "../../lib/campaign/types.ts";

interface CampaignCanvasProps {
  document: CampaignDocument;
  selectedLayerId: string | null;
  zoom: number;
  isExporting?: boolean;
  isMaskPainting?: boolean;
  maskBrushMode?: "keep" | "erase";
  maskBrushSize?: number;
  maskStrokes?: CampaignMaskStroke[];
  stageRef?: React.RefObject<Konva.Stage | null>;
  onSelectLayer: (layerId: string | null) => void;
  onCommitLayerChange: (layerId: string, patch: Partial<CampaignLayer>) => void;
  onAddMaskStroke?: (stroke: CampaignMaskStroke) => void;
  onImagesReadyChange?: (ready: boolean) => void;
}

function useLoadedImages(layers: CampaignLayer[]) {
  const [images, setImages] = useState<Record<string, HTMLImageElement>>({});

  useEffect(() => {
    let cancelled = false;
    const urls = Array.from(
      new Set(
        layers
          .map((l) => l.src)
          .filter((src): src is string => Boolean(src))
      )
    );

    for (const url of urls) {
      if (images[url]) continue;
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (!cancelled) {
          setImages((prev) => ({ ...prev, [url]: img }));
        }
      };
      img.src = url;
    }

    return () => {
      cancelled = true;
    };
  }, [layers, images]);

  return images;
}

export function CampaignCanvas({
  document,
  selectedLayerId,
  zoom,
  isExporting = false,
  isMaskPainting = false,
  maskBrushMode = "keep",
  maskBrushSize = 0.06,
  maskStrokes = [],
  stageRef,
  onSelectLayer,
  onCommitLayerChange,
  onAddMaskStroke,
  onImagesReadyChange,
}: CampaignCanvasProps) {
  const internalStageRef = useRef<Konva.Stage | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const nodeRefs = useRef<Record<string, Konva.Node | null>>({});
  const activeStrokeRef = useRef<number[] | null>(null);
  const [brushCursor, setBrushCursor] = useState<{ x: number; y: number } | null>(null);
  const [liveStroke, setLiveStroke] = useState<number[]>([]);
  const images = useLoadedImages(document.layers);

  // Cache filtered offscreen canvases by (url + filterSignature) so base image
  // and any foreground mask share the exact same treatment with zero flicker.
  const filteredCache = useMemo(() => {
    const map = new Map<string, HTMLCanvasElement>();
    for (const layer of document.layers) {
      if (
        (layer.type === "source-image" || layer.type === "logo") &&
        layer.src &&
        hasActiveFilters(layer.filters)
      ) {
        const img = images[layer.src];
        if (!img) continue;
        const sig = `${layer.src}::${getFilterSignature(layer.filters)}`;
        if (!map.has(sig)) {
          map.set(sig, renderFilteredImageCanvas(img, layer.filters));
        }
      }
    }
    return map;
  }, [document.layers, images]);

  const sourceLayer = document.layers.find((l) => l.type === "source-image");
  const selectedLayer = document.layers.find((l) => l.id === selectedLayerId);

  const allVisibleImagesReady = useMemo(() => {
    const requiredUrls = document.layers
      .filter(
        (l) =>
          l.visible &&
          (l.type === "source-image" || l.type === "logo") &&
          Boolean(l.src)
      )
      .map((l) => l.src!);
    if (requiredUrls.length === 0) return true;
    return requiredUrls.every((url) => Boolean(images[url]));
  }, [document.layers, images]);

  useEffect(() => {
    onImagesReadyChange?.(allVisibleImagesReady);
  }, [allVisibleImagesReady, onImagesReadyChange]);

  // Measure headline layer using fitTextToBox so supporting copy never collides
  // when a headline wraps onto multiple lines (e.g. "Introducing Luxury perfume.").
  const headlineFit = useMemo(() => {
    const hl = document.layers.find(
      (l) => l.visible && l.type === "headline"
    );
    if (!hl) return null;
    const raw = hl.text ?? "";
    const text =
      hl.textTransform === "uppercase"
        ? raw.toUpperCase()
        : hl.textTransform === "lowercase"
          ? raw.toLowerCase()
          : raw;
    const result = fitTextToBox({
      text,
      fontSize: hl.fontSize ?? 48,
      maxWidth: hl.width,
      maxHeight: Math.max(hl.height, (hl.fontSize ?? 48) * 3.6),
      lineHeight: hl.lineHeight ?? 1.18,
      letterSpacing: hl.letterSpacing ?? 0,
      minFontSize: 18,
    });
    return {
      layerId: hl.id,
      topY: hl.y,
      bottomY: hl.y + result.estimatedHeight,
      fontSize: result.fontSize,
    };
  }, [document.layers]);
  const keepRatio =
    selectedLayer?.type === "source-image" || selectedLayer?.type === "logo";

  useEffect(() => {
    const tr = transformerRef.current;
    if (!tr) return;
    if (
      !isExporting &&
      !isMaskPainting &&
      selectedLayerId &&
      selectedLayer &&
      !selectedLayer.locked &&
      selectedLayer.type !== "background" &&
      nodeRefs.current[selectedLayerId]
    ) {
      tr.nodes([nodeRefs.current[selectedLayerId]!]);
      tr.getLayer()?.batchDraw();
    } else {
      tr.nodes([]);
      tr.getLayer()?.batchDraw();
    }
  }, [selectedLayerId, selectedLayer, isExporting, isMaskPainting, document.layers]);

  function getNormalizedPoint(stage: Konva.Stage): [number, number] | null {
    if (!sourceLayer) return null;
    const pointer = stage.getPointerPosition();
    if (!pointer) return null;
    const docX = pointer.x / zoom;
    const docY = pointer.y / zoom;
    const nx = (docX - sourceLayer.x) / Math.max(1, sourceLayer.width);
    const ny = (docY - sourceLayer.y) / Math.max(1, sourceLayer.height);
    return [Math.max(0, Math.min(1, nx)), Math.max(0, Math.min(1, ny))];
  }

  function setStageRef(node: Konva.Stage | null) {
    internalStageRef.current = node;
    if (stageRef) {
      stageRef.current = node;
    }
  }

  return (
    <div
      className="inline-block shadow-2xl rounded-lg overflow-hidden border border-[var(--border-subtle)] bg-black"
      style={{
        width: document.width * zoom,
        height: document.height * zoom,
      }}
    >
      <Stage
        ref={setStageRef}
        width={document.width * zoom}
        height={document.height * zoom}
        scaleX={zoom}
        scaleY={zoom}
        onMouseDown={(e) => {
          const stage = e.target.getStage();
          if (isMaskPainting && stage) {
            const pt = getNormalizedPoint(stage);
            if (pt) {
              activeStrokeRef.current = [...pt];
              setLiveStroke([...pt]);
            }
            return;
          }
          if (e.target === stage) {
            onSelectLayer(null);
          }
        }}
        onMouseMove={(e) => {
          const stage = e.target.getStage();
          if (!isMaskPainting || !stage) return;
          const pointer = stage.getPointerPosition();
          if (pointer) {
            setBrushCursor({ x: pointer.x / zoom, y: pointer.y / zoom });
          }
          if (!activeStrokeRef.current) return;
          const pt = getNormalizedPoint(stage);
          if (pt) {
            activeStrokeRef.current.push(pt[0], pt[1]);
            setLiveStroke([...activeStrokeRef.current]);
          }
        }}
        onMouseUp={() => {
          if (isMaskPainting && activeStrokeRef.current && onAddMaskStroke) {
            const committed = activeStrokeRef.current;
            activeStrokeRef.current = null;
            setLiveStroke([]);
            onAddMaskStroke({
              points: committed,
              radius: maskBrushSize,
              mode: maskBrushMode,
            });
          }
        }}
        onMouseLeave={() => {
          setBrushCursor(null);
          if (isMaskPainting && activeStrokeRef.current && onAddMaskStroke) {
            const committed = activeStrokeRef.current;
            activeStrokeRef.current = null;
            setLiveStroke([]);
            onAddMaskStroke({
              points: committed,
              radius: maskBrushSize,
              mode: maskBrushMode,
            });
          }
        }}
        onTouchStart={(e) => {
          if (e.target === e.target.getStage()) {
            onSelectLayer(null);
          }
        }}
      >
        <Layer>
          {document.layers.map((layer) => {
            if (!layer.visible) return null;

            const commonProps = {
              x: layer.x,
              y: layer.y,
              scaleX: layer.scaleX,
              scaleY: layer.scaleY,
              rotation: layer.rotation,
              opacity: layer.opacity,
              listening: !isMaskPainting,
              draggable: !isMaskPainting && !layer.locked && layer.type !== "background",
              onClick: () => {
                if (layer.type !== "background") {
                  onSelectLayer(layer.id);
                } else {
                  onSelectLayer(null);
                }
              },
              onTap: () => {
                if (layer.type !== "background") {
                  onSelectLayer(layer.id);
                } else {
                  onSelectLayer(null);
                }
              },
              onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => {
                onCommitLayerChange(layer.id, {
                  x: Math.round(e.target.x()),
                  y: Math.round(e.target.y()),
                });
              },
              onTransformEnd: (e: Konva.KonvaEventObject<Event>) => {
                const node = e.target;
                const scaleX = node.scaleX();
                const scaleY = node.scaleY();
                node.scaleX(1);
                node.scaleY(1);
                onCommitLayerChange(layer.id, {
                  x: Math.round(node.x()),
                  y: Math.round(node.y()),
                  width: Math.max(20, Math.round(layer.width * scaleX)),
                  height: Math.max(20, Math.round(layer.height * scaleY)),
                  rotation: Math.round(node.rotation()),
                  scaleX: 1,
                  scaleY: 1,
                });
              },
            };

            if (layer.type === "background") {
              const hasGradient = Boolean(layer.gradientTo);
              return (
                <Rect
                  key={layer.id}
                  ref={(node) => {
                    nodeRefs.current[layer.id] = node;
                  }}
                  x={0}
                  y={0}
                  width={document.width}
                  height={document.height}
                  opacity={layer.opacity}
                  fill={hasGradient ? undefined : layer.backgroundColor ?? "#0f172a"}
                  fillLinearGradientStartPoint={
                    hasGradient ? { x: 0, y: 0 } : undefined
                  }
                  fillLinearGradientEndPoint={
                    hasGradient
                      ? { x: document.width, y: document.height }
                      : undefined
                  }
                  fillLinearGradientColorStops={
                    hasGradient
                      ? [
                          0,
                          layer.backgroundColor ?? "#0f172a",
                          1,
                          layer.gradientTo ?? "#1e293b",
                        ]
                      : undefined
                  }
                  onClick={() => onSelectLayer(null)}
                  onTap={() => onSelectLayer(null)}
                />
              );
            }

            if (layer.type === "overlay") {
              const hasGradient = Boolean(layer.gradientTo);
              const isTop = layer.gradientDirection === "top-scrim";
              const isBottom = layer.gradientDirection === "bottom-scrim";
              const isHoriz = layer.gradientDirection === "horizontal";
              return (
                <Rect
                  key={layer.id}
                  ref={(node) => {
                    nodeRefs.current[layer.id] = node;
                  }}
                  {...commonProps}
                  width={layer.width}
                  height={layer.height}
                  fill={hasGradient ? undefined : layer.backgroundColor ?? "#000000"}
                  fillLinearGradientStartPoint={
                    hasGradient ? { x: 0, y: 0 } : undefined
                  }
                  fillLinearGradientEndPoint={
                    hasGradient
                      ? isTop || isBottom
                        ? { x: 0, y: layer.height }
                        : isHoriz
                          ? { x: layer.width, y: 0 }
                          : { x: layer.width, y: layer.height }
                      : undefined
                  }
                  fillLinearGradientColorStops={
                    hasGradient
                      ? [
                          0,
                          layer.backgroundColor ?? "rgba(0,0,0,0)",
                          1,
                          layer.gradientTo ?? "#000000",
                        ]
                      : undefined
                  }
                />
              );
            }

            if (layer.type === "shape") {
              if (layer.shapeKind === "line") {
                return (
                  <Rect
                    key={layer.id}
                    ref={(node) => {
                      nodeRefs.current[layer.id] = node;
                    }}
                    {...commonProps}
                    width={layer.width}
                    height={Math.max(1, layer.height)}
                    fill={layer.backgroundColor ?? "#d6c7b2"}
                  />
                );
              }
              if (layer.shapeKind === "circle") {
                return (
                  <Circle
                    key={layer.id}
                    ref={(node) => {
                      nodeRefs.current[layer.id] = node;
                    }}
                    {...commonProps}
                    radius={Math.min(layer.width, layer.height) / 2}
                    offsetX={-layer.width / 2}
                    offsetY={-layer.height / 2}
                    fill={layer.backgroundColor ?? "#14b8a6"}
                  />
                );
              }
              return (
                <Rect
                  key={layer.id}
                  ref={(node) => {
                    nodeRefs.current[layer.id] = node;
                  }}
                  {...commonProps}
                  width={layer.width}
                  height={layer.height}
                  cornerRadius={
                    layer.shapeKind === "pill" ? 999 : layer.borderRadius ?? 16
                  }
                  fill={layer.backgroundColor ?? "#14b8a6"}
                />
              );
            }

            if (layer.type === "source-image" || layer.type === "logo") {
              const img = layer.src ? images[layer.src] : undefined;
              if (!img) {
                return (
                  <Rect
                    key={layer.id}
                    ref={(node) => {
                      nodeRefs.current[layer.id] = node;
                    }}
                    {...commonProps}
                    width={layer.width}
                    height={layer.height}
                    fill="#1e293b"
                    cornerRadius={layer.borderRadius ?? 0}
                  />
                );
              }
              const filterSig = hasActiveFilters(layer.filters)
                ? `${layer.src}::${getFilterSignature(layer.filters)}`
                : "";
              const displayImage: HTMLImageElement | HTMLCanvasElement =
                (filterSig && filteredCache.get(filterSig)) || img;
              const vignette = Math.max(0, Math.min(1, layer.filters?.vignette ?? 0));
              const crop = computeImageCrop({
                frameWidth: layer.width,
                frameHeight: layer.height,
                naturalWidth: layer.naturalWidth ?? img.naturalWidth,
                naturalHeight: layer.naturalHeight ?? img.naturalHeight,
                fitMode: layer.fitMode ?? (layer.type === "logo" ? "fit" : "fill"),
                imageZoom: layer.imageZoom ?? 1,
                focalX: layer.focalX ?? 0.5,
                focalY: layer.focalY ?? 0.5,
              });
              const flipped = Boolean(layer.flipX);
              return (
                <Group
                  key={layer.id}
                  ref={(node) => {
                    nodeRefs.current[layer.id] = node;
                  }}
                  {...commonProps}
                  width={layer.width}
                  height={layer.height}
                  clipFunc={
                    layer.borderRadius
                      ? (ctx) => {
                          const r = Math.min(
                            layer.borderRadius ?? 0,
                            layer.width / 2,
                            layer.height / 2
                          );
                          ctx.beginPath();
                          ctx.moveTo(r, 0);
                          ctx.lineTo(layer.width - r, 0);
                          ctx.quadraticCurveTo(layer.width, 0, layer.width, r);
                          ctx.lineTo(layer.width, layer.height - r);
                          ctx.quadraticCurveTo(
                            layer.width,
                            layer.height,
                            layer.width - r,
                            layer.height
                          );
                          ctx.lineTo(r, layer.height);
                          ctx.quadraticCurveTo(0, layer.height, 0, layer.height - r);
                          ctx.lineTo(0, r);
                          ctx.quadraticCurveTo(0, 0, r, 0);
                          ctx.closePath();
                        }
                      : undefined
                  }
                >
                  <KonvaImage
                    image={displayImage}
                    x={flipped ? crop.drawX + crop.drawWidth : crop.drawX}
                    y={crop.drawY}
                    width={crop.drawWidth}
                    height={crop.drawHeight}
                    scaleX={flipped ? -1 : 1}
                    crop={{
                      x: crop.cropX,
                      y: crop.cropY,
                      width: crop.cropWidth,
                      height: crop.cropHeight,
                    }}
                  />
                  {vignette > 0.01 ? (
                    <Rect
                      listening={false}
                      x={0}
                      y={0}
                      width={layer.width}
                      height={layer.height}
                      fillRadialGradientStartPoint={{
                        x: layer.width / 2,
                        y: layer.height / 2,
                      }}
                      fillRadialGradientStartRadius={
                        Math.min(layer.width, layer.height) * 0.25
                      }
                      fillRadialGradientEndPoint={{
                        x: layer.width / 2,
                        y: layer.height / 2,
                      }}
                      fillRadialGradientEndRadius={
                        Math.max(layer.width, layer.height) * 0.72
                      }
                      fillRadialGradientColorStops={[
                        0,
                        "rgba(0,0,0,0)",
                        1,
                        `rgba(0,0,0,${(vignette * 0.78).toFixed(3)})`,
                      ]}
                    />
                  ) : null}
                </Group>
              );
            }

            if (layer.type === "cta") {
              const rawText = layer.text ?? "Learn more";
              const displayText =
                layer.textTransform === "uppercase"
                  ? rawText.toUpperCase()
                  : layer.textTransform === "lowercase"
                    ? rawText.toLowerCase()
                    : rawText;
              return (
                <Group
                  key={layer.id}
                  ref={(node) => {
                    nodeRefs.current[layer.id] = node;
                  }}
                  {...commonProps}
                  width={layer.width}
                  height={layer.height}
                >
                  <Rect
                    width={layer.width}
                    height={layer.height}
                    fill={
                      layer.backgroundColor === "transparent"
                        ? undefined
                        : layer.backgroundColor ?? "#14b8a6"
                    }
                    stroke={layer.borderColor}
                    strokeWidth={layer.borderWidth ?? 0}
                    cornerRadius={layer.borderRadius ?? 0}
                  />
                  <Text
                    width={layer.width}
                    height={layer.height}
                    text={displayText}
                    fontFamily={layer.fontFamily ?? "Inter, sans-serif"}
                    fontSize={layer.fontSize ?? 24}
                    fontStyle={
                      layer.fontStyle === "italic"
                        ? `${layer.fontWeight ?? "500"} italic`
                        : layer.fontWeight ?? "600"
                    }
                    letterSpacing={layer.letterSpacing ?? 0}
                    fill={layer.fill ?? "#042f2e"}
                    align="center"
                    verticalAlign="middle"
                  />
                </Group>
              );
            }

            const rawText = layer.text ?? "";
            const displayText =
              layer.textTransform === "uppercase"
                ? rawText.toUpperCase()
                : layer.textTransform === "lowercase"
                  ? rawText.toLowerCase()
                  : rawText;

            const isHeadline =
              layer.type === "headline" && headlineFit?.layerId === layer.id;
            const effectiveFontSize = isHeadline
              ? headlineFit.fontSize
              : layer.fontSize ?? 32;

            // Keep supporting copy readable below a wrapped headline unless user
            // explicitly dragged it elsewhere.
            const minSupportGap = 18;
            const effectiveY =
              layer.type === "supporting-text" &&
              !layer.userPositioned &&
              headlineFit &&
              layer.y >= headlineFit.topY &&
              layer.y < headlineFit.bottomY + minSupportGap
                ? Math.min(
                    document.height - 40,
                    headlineFit.bottomY + minSupportGap
                  )
                : layer.y;

            const adjustedLayer =
              effectiveY !== layer.y || effectiveFontSize !== layer.fontSize
                ? { ...layer, y: effectiveY, fontSize: effectiveFontSize }
                : layer;

            if (layer.behindSubject && maskStrokes.length > 0 && sourceLayer) {
              const maskedCanvas = renderMaskedTextCanvas({
                docWidth: document.width,
                docHeight: document.height,
                sourceLayer,
                textLayer: adjustedLayer,
                strokes: maskStrokes,
              });
              return (
                <KonvaImage
                  key={layer.id}
                  ref={(node) => {
                    nodeRefs.current[layer.id] = node;
                  }}
                  x={0}
                  y={0}
                  width={document.width}
                  height={document.height}
                  image={maskedCanvas}
                  listening={!isMaskPainting}
                  onClick={() => {
                    if (!isMaskPainting) onSelectLayer(layer.id);
                  }}
                  onTap={() => {
                    if (!isMaskPainting) onSelectLayer(layer.id);
                  }}
                />
              );
            }

            return (
              <Text
                key={layer.id}
                ref={(node) => {
                  nodeRefs.current[layer.id] = node;
                }}
                {...commonProps}
                y={effectiveY}
                width={layer.width}
                text={displayText}
                wrap="word"
                fontFamily={layer.fontFamily ?? "Inter, sans-serif"}
                fontSize={effectiveFontSize}
                fontStyle={
                  layer.fontStyle === "italic"
                    ? `${layer.fontWeight ?? "400"} italic`
                    : layer.fontWeight ?? "600"
                }
                letterSpacing={layer.letterSpacing ?? 0}
                lineHeight={layer.lineHeight ?? 1.18}
                fill={layer.fill ?? "#ffffff"}
                stroke={layer.stroke}
                strokeWidth={layer.strokeWidth ?? 0}
                shadowColor={layer.shadowColor}
                shadowBlur={layer.shadowBlur ?? 0}
                shadowOpacity={layer.shadowOpacity ?? 0}
                shadowOffsetY={layer.shadowOffsetY ?? 0}
                align={layer.align ?? "left"}
              />
            );
          })}

          {!isExporting && isMaskPainting && sourceLayer ? (
            <Group name="export-exclude" listening={false}>
              {liveStroke.length >= 4 ? (
                <Line
                  points={liveStroke.map((v, i) =>
                    i % 2 === 0
                      ? sourceLayer.x + v * sourceLayer.width
                      : sourceLayer.y + v * sourceLayer.height
                  )}
                  stroke={maskBrushMode === "erase" ? "#f43f5e" : "#14b8a6"}
                  strokeWidth={
                    Math.max(
                      2,
                      maskBrushSize * Math.min(sourceLayer.width, sourceLayer.height) * 2
                    )
                  }
                  lineCap="round"
                  lineJoin="round"
                  opacity={0.45}
                />
              ) : null}
              {brushCursor ? (
                <Circle
                  x={brushCursor.x}
                  y={brushCursor.y}
                  radius={
                    Math.max(
                      2,
                      maskBrushSize * Math.min(sourceLayer.width, sourceLayer.height)
                    )
                  }
                  stroke={maskBrushMode === "erase" ? "#f43f5e" : "#14b8a6"}
                  strokeWidth={2}
                  dash={[6, 4]}
                />
              ) : null}
            </Group>
          ) : null}

          {!isExporting && document.formatId === "story" ? (
            <Group name="export-exclude" listening={false}>
              <Rect
                x={48}
                y={220}
                width={document.width - 96}
                height={document.height - 460}
                stroke="#14b8a6"
                strokeWidth={2}
                dash={[10, 8]}
                opacity={0.55}
              />
            </Group>
          ) : null}

          {!isExporting ? (
            <Transformer
              ref={transformerRef}
              keepRatio={keepRatio}
              borderStroke="#14b8a6"
              borderStrokeWidth={2}
              anchorStroke="#14b8a6"
              anchorFill="#ffffff"
              anchorSize={9}
              anchorCornerRadius={2}
              rotateEnabled
            />
          ) : null}
        </Layer>
      </Stage>
    </div>
  );
}
