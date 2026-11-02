import { Badge } from "@/components/ui/Badge";
import { formatUnits } from "@/lib/format";
import type { ApplianceShare } from "@/features/overview/overview-model";

interface ApplianceBreakdownProps {
  shares: ApplianceShare[];
  essentialUnitsPerDay: number;
  flexibleUnitsPerDay: number;
}

/**
 * Per-appliance estimated units/day with a mini bar, plus the essential vs
 * flexible split that feeds daily planning.
 */
export function ApplianceBreakdown({
  shares,
  essentialUnitsPerDay,
  flexibleUnitsPerDay,
}: ApplianceBreakdownProps) {
  const max = Math.max(...shares.map((s) => s.unitsPerDay), 0.1);
  const total = essentialUnitsPerDay + flexibleUnitsPerDay;

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <Badge tone="brand">
          Essential ≈ {formatUnits(essentialUnitsPerDay)} units/day
        </Badge>
        <Badge tone="neutral">
          Flexible ≈ {formatUnits(flexibleUnitsPerDay)} units/day
        </Badge>
        <Badge tone="neutral">Total ≈ {formatUnits(total)} units/day</Badge>
      </div>

      <ul className="flex flex-col gap-3">
        {shares.map(({ appliance, unitsPerDay }) => (
          <li key={appliance.id} className="flex items-center gap-3">
            <div className="w-28 shrink-0">
              <p className="truncate text-sm font-medium text-ink">
                {appliance.name}
              </p>
              <p className="text-[11px] text-ink-muted">
                {appliance.quantity}× {appliance.wattage}W ·{" "}
                {appliance.category}
              </p>
            </div>
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-cream-200">
              <div
                className={
                  appliance.category === "essential"
                    ? "h-full rounded-full bg-brand-500"
                    : "h-full rounded-full bg-brand-300"
                }
                style={{ width: `${(unitsPerDay / max) * 100}%` }}
              />
            </div>
            <span className="w-14 shrink-0 text-right text-sm tabular-nums text-ink">
              {formatUnits(unitsPerDay)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
