import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/cn";

/**
 * Explicit "Demo data" marker. Used wherever the UI shows illustrative sample
 * figures so nothing is mistaken for a real reading, bill or account value.
 */
export function DemoBadge({
  label = "Demo data",
  className,
}: {
  label?: string;
  className?: string;
}) {
  const shortDefault = label === "Demo data";
  return (
    <Badge
      tone="warn"
      className={cn(
        shortDefault ? "uppercase tracking-wide" : "normal-case tracking-normal",
        className,
      )}
    >
      {label}
    </Badge>
  );
}
