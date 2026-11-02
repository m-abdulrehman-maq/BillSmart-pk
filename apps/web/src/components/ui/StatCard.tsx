import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "@/components/icons";

interface StatCardProps {
  label: string;
  value: ReactNode;
  unit?: string;
  hint?: string;
  icon?: IconName;
  tone?: "default" | "good" | "warn" | "danger";
}

const toneRing: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "text-brand-600 bg-brand-50",
  good: "text-brand-600 bg-brand-50",
  warn: "text-warn bg-warn-soft",
  danger: "text-danger bg-danger-soft",
};

/** A compact metric tile: label, large value, optional unit/hint and icon. */
export function StatCard({
  label,
  value,
  unit,
  hint,
  icon,
  tone = "default",
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-line bg-cream-50 px-4 py-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
          {label}
        </p>
        {icon ? (
          <span
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-lg",
              toneRing[tone],
            )}
          >
            <Icon name={icon} width={16} height={16} />
          </span>
        ) : null}
      </div>
      <div className="mt-2 flex items-baseline gap-1">
        <span className="text-2xl font-semibold tracking-tight text-ink">
          {value}
        </span>
        {unit ? (
          <span className="text-sm font-medium text-ink-muted">{unit}</span>
        ) : null}
      </div>
      {hint ? <p className="mt-1 text-xs text-ink-muted">{hint}</p> : null}
    </div>
  );
}
