import { Badge } from "@/components/ui/Badge";

/**
 * Explicit "Demo data" marker. Used wherever the UI shows illustrative sample
 * figures so nothing is mistaken for a real reading, bill or account value.
 */
export function DemoBadge({ label = "Demo data" }: { label?: string }) {
  return (
    <Badge tone="warn" className="uppercase tracking-wide">
      {label}
    </Badge>
  );
}
