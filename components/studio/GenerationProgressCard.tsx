"use client";

import {
  BookmarkPlus,
  Columns2,
  Download,
  LayoutTemplate,
  Film,
  Pencil,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { GenerationSnapshot } from "../../lib/generations/runner.ts";
import { StatusBadge, type StatusTone } from "../ui/StatusBadge.tsx";

const STATUS_META: Record<
  GenerationSnapshot["status"],
  { label: string; tone: StatusTone }
> = {
  preparing: { label: "Preparing", tone: "active" },
  queued: { label: "Queued", tone: "active" },
  generating: { label: "Generating", tone: "active" },
  awaiting_input: { label: "Awaiting input", tone: "warning" },
  completed: { label: "Completed", tone: "success" },
  failed: { label: "Failed", tone: "error" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

export function GenerationProgressCard({
  snapshot,
  videoEnabled = false,
  videoDisabledReason = null,
  streamDisconnected = false,
  onRespond,
  onReconnect,
  onEdit,
  onCompare,
  onSave,
  onAnimate,
}: {
  snapshot: GenerationSnapshot;
  videoEnabled?: boolean;
  videoDisabledReason?: string | null;
  streamDisconnected?: boolean;
  onRespond?: (
    generationId: string,
    decision: "approve" | "decline",
    answer?: string
  ) => Promise<void>;
  onReconnect?: (generationId: string) => void;
  onEdit?: (snapshot: GenerationSnapshot) => void;
  onCompare?: (snapshot: GenerationSnapshot) => void;
  onSave?: (assetId: string) => void;
  onAnimate?: (snapshot: GenerationSnapshot) => void;
}) {
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const isActive =
    snapshot.status === "preparing" ||
    snapshot.status === "queued" ||
    snapshot.status === "generating";

  useEffect(() => {
    if (!isActive) return;
    const timer = setInterval(() => setNowMs(Date.now()), 250);
    return () => clearInterval(timer);
  }, [isActive]);

  const startMs = new Date(snapshot.createdAt).getTime();
  const endMs = snapshot.completedAt
    ? new Date(snapshot.completedAt).getTime()
    : nowMs;
  const elapsedSeconds = Math.max(0, (endMs - startMs) / 1000).toFixed(1);

  const meta = STATUS_META[snapshot.status];

  function getDownloadFilename(mimeType: string, id: string) {
    const ext = mimeType.includes("video")
      ? "mp4"
      : mimeType.includes("svg")
        ? "svg"
        : mimeType.includes("webp")
          ? "webp"
          : mimeType.includes("jpeg")
            ? "jpg"
            : "png";
    return `velora-${id.slice(0, 8)}.${ext}`;
  }

  async function handleDownload(url: string, mimeType: string, id: string) {
    const filename = getDownloadFilename(mimeType, id);
    if (url.startsWith("data:")) {
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }

    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }

  async function handleAction(decision: "approve" | "decline", choice?: string) {
    if (!onRespond || submitting) return;
    setSubmitting(true);
    try {
      await onRespond(snapshot.id, decision, choice ?? answer);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <article
      aria-live="polite"
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sidebar)] p-4 space-y-3 max-w-[90%]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <StatusBadge tone={meta.tone} label={meta.label} />
          <span className="text-xs text-[var(--text-secondary)]">
            {elapsedSeconds}s
          </span>
          {snapshot.isSimulated ? (
            <span className="text-xs text-[var(--text-secondary)]">
              · Demo mode
            </span>
          ) : null}
        </div>
        {snapshot.providerResponseId ? (
          <span className="text-[11px] font-mono text-[var(--text-secondary)]">
            {snapshot.providerResponseId}
          </span>
        ) : null}
      </div>

      {snapshot.status === "awaiting_input" && snapshot.pendingQuestion ? (
        <div className="rounded-lg border border-amber-300 dark:border-amber-800/70 bg-amber-100/60 dark:bg-amber-950/40 p-3 space-y-3">
          <p className="text-sm text-[var(--text-primary)]">
            {snapshot.pendingQuestion.prompt}
          </p>

          {snapshot.pendingQuestion.description &&
          snapshot.pendingQuestion.description !==
            snapshot.pendingQuestion.prompt ? (
            <p className="text-xs text-[var(--text-secondary)]">
              {snapshot.pendingQuestion.description}
            </p>
          ) : null}

          {snapshot.pendingQuestion.choices?.length ? (
            <div className="flex flex-wrap gap-2">
              {snapshot.pendingQuestion.choices.map((choice) => (
                <button
                  key={choice}
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleAction("approve", choice)}
                  className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-medium hover:border-[var(--accent-brand)] cursor-pointer"
                >
                  {choice}
                </button>
              ))}
            </div>
          ) : (
            <input
              type="text"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Optional short answer..."
              className="w-full h-10 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 text-sm"
            />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleAction("approve")}
              className="h-9 px-3 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-xs font-medium cursor-pointer"
            >
              Approve
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleAction("decline")}
              className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-medium cursor-pointer"
            >
              Decline
            </button>
          </div>
        </div>
      ) : null}

      {isActive && streamDisconnected && onReconnect ? (
        <div className="rounded-lg border border-amber-300/60 dark:border-amber-800/60 bg-amber-100/40 dark:bg-amber-950/30 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
          <span>Connection interrupted. Last known status preserved.</span>
          <button
            type="button"
            onClick={() => onReconnect(snapshot.id)}
            className="h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw size={14} aria-hidden="true" />
            <span>Check status</span>
          </button>
        </div>
      ) : null}

      {snapshot.status === "failed" ? (
        <div className="rounded-lg border border-red-300 dark:border-red-800/70 bg-red-100/70 dark:bg-red-950/50 p-3 flex flex-wrap items-center justify-between gap-2 text-sm text-red-700 dark:text-red-300">
          <span>
            {snapshot.errorMessage ?? "Generation could not be completed."}
          </span>
          {onReconnect ? (
            <button
              type="button"
              onClick={() => onReconnect(snapshot.id)}
              className="h-8 px-2.5 rounded-lg border border-red-400/50 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw size={14} aria-hidden="true" />
              <span>Check status</span>
            </button>
          ) : null}
        </div>
      ) : null}

      {snapshot.outputText ? (
        <p className="text-sm text-[var(--text-primary)] whitespace-pre-wrap">
          {snapshot.outputText}
        </p>
      ) : null}

      {snapshot.asset ? (
        <div className="space-y-2">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden">
            {snapshot.asset.mimeType.startsWith("video/") ? (
              <video
                src={snapshot.asset.previewUrl}
                poster={snapshot.asset.sourcePreviewUrl ?? undefined}
                controls
                playsInline
                preload="metadata"
                className="w-full max-h-[420px]"
              />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={snapshot.asset.previewUrl}
                alt={snapshot.prompt}
                className="w-full max-h-[420px] object-contain"
              />
            )}
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {onEdit && snapshot.mediaType === "image" ? (
              <button
                type="button"
                onClick={() => onEdit(snapshot)}
                className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-medium inline-flex items-center gap-1.5 hover:border-[var(--accent-brand)] cursor-pointer"
              >
                <Pencil size={14} aria-hidden="true" />
                <span>Edit</span>
              </button>
            ) : null}
            {onAnimate && snapshot.mediaType === "image" ? (
              <button
                type="button"
                disabled={!videoEnabled}
                title={
                  !videoEnabled
                    ? (videoDisabledReason ??
                      "Video generation is disabled until a video budget is approved.")
                    : "Animate this image"
                }
                onClick={() => onAnimate(snapshot)}
                className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-medium inline-flex items-center gap-1.5 hover:border-[var(--accent-brand)] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                <Film size={14} aria-hidden="true" />
                <span>{videoEnabled ? "Animate" : "Animate (Unavailable)"}</span>
              </button>
            ) : null}
            {snapshot.asset.sourcePreviewUrl && onCompare ? (
              <button
                type="button"
                onClick={() => onCompare(snapshot)}
                className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-medium inline-flex items-center gap-1.5 hover:border-[var(--accent-brand)] cursor-pointer"
              >
                <Columns2 size={14} aria-hidden="true" />
                <span>Compare</span>
              </button>
            ) : null}
            {onSave && snapshot.asset ? (
              <button
                type="button"
                onClick={() => onSave(snapshot.asset!.id)}
                className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-medium inline-flex items-center gap-1.5 hover:border-[var(--accent-brand)] cursor-pointer"
              >
                <BookmarkPlus size={14} aria-hidden="true" />
                <span>Save</span>
              </button>
            ) : null}
            {snapshot.mediaType === "image" &&
            snapshot.asset &&
            !snapshot.asset.mimeType.includes("svg") ? (
              <Link
                href={`/campaign?assetId=${encodeURIComponent(snapshot.asset.id)}`}
                className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-medium inline-flex items-center gap-1.5 hover:border-[var(--accent-brand)]"
              >
                <LayoutTemplate size={14} aria-hidden="true" />
                <span>Create campaign</span>
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() =>
                void handleDownload(
                  snapshot.asset!.previewUrl,
                  snapshot.asset!.mimeType,
                  snapshot.id
                )
              }
              className="h-9 px-3.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-xs font-medium inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer"
            >
              <Download size={14} aria-hidden="true" />
              <span>
                {snapshot.mediaType === "video"
                  ? "Download video"
                  : "Download image"}
              </span>
            </button>
          </div>
        </div>
      ) : null}
    </article>
  );
}
