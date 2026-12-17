import {
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  Loader2,
  XCircle,
} from "lucide-react";

export type StatusTone = "success" | "warning" | "error" | "active" | "neutral";

const TONE_CLASSES: Record<StatusTone, string> = {
  success:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  warning:
    "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  error: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  active: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300",
  neutral: "bg-zinc-100 text-zinc-700 dark:bg-zinc-950 dark:text-zinc-300",
};

const TONE_ICONS: Record<StatusTone, typeof CheckCircle2> = {
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
  active: Loader2,
  neutral: CircleDashed,
};

export function StatusBadge({
  tone,
  label,
}: {
  tone: StatusTone;
  label: string;
}) {
  const Icon = TONE_ICONS[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium ${TONE_CLASSES[tone]}`}
    >
      <Icon
        size={14}
        className={tone === "active" ? "animate-spin" : undefined}
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  );
}
