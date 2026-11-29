import {
  addCalendarDays,
  cycleWindow,
  dailyConsumptionFromReadings,
  daysBetween,
  movingAverage,
  projectCycleUnits,
  type ForecastResult,
  type Meter,
  type MeterReading,
} from "@billsmart/shared";

const LABEL =
  "Fallback forecast (7-day moving average). Used when the forecast service is offline.";

/**
 * Local fallback used by forecast-live when the FastAPI service is unreachable.
 * Keep the return shape stable for charts and callers.
 */
export function forecastMeter(
  meter: Meter,
  readings: MeterReading[],
  asOf: string,
): ForecastResult {
  const window = cycleWindow(meter.billingCycleDay, asOf);
  const inCycle = readings
    .filter((r) => r.meterId === meter.id && r.date >= window.start && r.date <= asOf)
    .sort((a, b) => a.date.localeCompare(b.date));
  const actual = dailyConsumptionFromReadings(inCycle);
  const avg = movingAverage(
    actual.map((p) => p.units),
    7,
  );
  const used = actual.reduce((sum, p) => sum + p.units, 0);
  const daysRemaining = Math.max(0, daysBetween(asOf, window.nextReading));
  const daily: ForecastResult["daily"] = actual.map((p) => ({
    date: p.date,
    units: p.units,
    kind: "actual" as const,
  }));
  for (let i = 1; i <= daysRemaining; i += 1) {
    daily.push({
      date: addCalendarDays(asOf, i),
      units: avg,
      kind: "forecast",
    });
  }
  return {
    meterId: meter.id,
    method: "seven-day-moving-average",
    label: LABEL,
    averageDailyUnits: avg,
    projectedCycleUnits: projectCycleUnits(used, avg, daysRemaining),
    daily,
  };
}
