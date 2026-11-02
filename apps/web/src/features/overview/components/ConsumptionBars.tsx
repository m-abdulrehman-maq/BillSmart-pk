import type { DailyConsumption } from "@billsmart/shared";
import { formatDate, formatUnits } from "@/lib/format";

/**
 * A compact, dependency-free bar chart of daily consumption. Each bar is
 * labeled and heights are scaled to the largest day in the series.
 */
interface ConsumptionBarsProps {
  series: DailyConsumption[];
  /** Show at most this many of the most recent points (keeps mobile readable). */
  limit?: number;
}

export function ConsumptionBars({ series, limit }: ConsumptionBarsProps) {
  if (series.length === 0) {
    return (
      <p className="text-sm text-ink-muted">
        Not enough readings yet to show daily consumption.
      </p>
    );
  }

  const visible = limit ? series.slice(-limit) : series;
  const max = Math.max(...visible.map((point) => point.units), 1);

  return (
    <div className="flex items-end gap-2 sm:gap-3" aria-hidden="false">
      {visible.map((point) => {
        const heightPct = Math.max(6, (point.units / max) * 100);
        return (
          <div
            key={point.date}
            className="flex flex-1 flex-col items-center gap-2"
            title={`${formatDate(point.date)}: ${formatUnits(point.units)} units`}
          >
            <div className="flex h-28 w-full items-end">
              <div
                className="w-full rounded-t-md bg-brand-400"
                style={{ height: `${heightPct}%` }}
              />
            </div>
            <span className="text-[11px] font-medium text-ink">
              {formatUnits(point.units)}
            </span>
            <span className="text-[10px] text-ink-muted">
              {formatDate(point.date)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
