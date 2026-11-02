import { cn } from "@/lib/cn";

interface ProgressBarProps {
  /** Current value. */
  value: number;
  /** Maximum (100% point). */
  max: number;
  /** Accessible label describing what the bar represents. */
  label: string;
  tone?: "brand" | "warn" | "danger";
}

const toneClasses: Record<NonNullable<ProgressBarProps["tone"]>, string> = {
  brand: "bg-brand-500",
  warn: "bg-warn",
  danger: "bg-danger",
};

/** A labeled, accessible progress meter. */
export function ProgressBar({
  value,
  max,
  label,
  tone = "brand",
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 1;
  const pct = Math.max(0, Math.min(100, (value / safeMax) * 100));

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={Math.round(safeMax)}
      className="h-2.5 w-full overflow-hidden rounded-full bg-cream-200"
    >
      <div
        className={cn("h-full rounded-full transition-all", toneClasses[tone])}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
