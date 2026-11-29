import type { ForecastResult } from "@billsmart/shared";
import { formatDate, formatUnits } from "@/lib/format";
import { NEEDS_14_DAYS_MESSAGE } from "@/lib/data/forecast-live";

/** Actual vs forecast daily units (CSS bars, no extra chart library). */
export function ForecastCompare({
  daily,
  limit = 14,
  needsMoreReadings = false,
  needsMessage = NEEDS_14_DAYS_MESSAGE,
}: {
  daily: ForecastResult["daily"];
  limit?: number;
  needsMoreReadings?: boolean;
  needsMessage?: string;
}) {
  if (daily.length === 0) {
    return (
      <p className="text-sm text-ink-muted">Not enough readings to chart yet.</p>
    );
  }
  const visible = daily.slice(-limit);
  const max = Math.max(...visible.map((p) => p.units), 1);

  return (
    <div>
      {needsMoreReadings ? (
        <p className="mb-3 text-sm text-ink-muted">{needsMessage}</p>
      ) : null}
      <ul className="mb-3 flex flex-wrap gap-3 text-xs text-ink-muted">
        <li className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-brand-500" />
          Actual
        </li>
        <li className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-brand-200" />
          {needsMoreReadings ? "Appliance estimate" : "Forecast"}
        </li>
      </ul>
      <div className="flex items-end gap-1.5 overflow-x-auto sm:gap-2">
        {visible.map((point) => {
          const heightPct = Math.max(6, (point.units / max) * 100);
          return (
            <div
              key={`${point.kind}-${point.date}`}
              className="flex w-8 shrink-0 flex-col items-center gap-1 sm:w-10"
              title={`${formatDate(point.date)}: ${formatUnits(point.units)} (${point.kind})`}
            >
              <div className="flex h-28 w-full items-end">
                <div
                  className={
                    point.kind === "actual"
                      ? "w-full rounded-t-md bg-brand-500"
                      : "w-full rounded-t-md bg-brand-200"
                  }
                  style={{ height: `${heightPct}%` }}
                />
              </div>
              <span className="text-[10px] text-ink-muted">
                {formatDate(point.date)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
