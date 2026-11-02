import {
  cycleWindow,
  daysBetween,
  type Alert,
  type Meter,
  type MeterReading,
} from "@billsmart/shared";
import { forecastMeter } from "@/lib/data/forecast";

const READING_LEAD_DAYS = 5;

/** Derive in-app alerts; merge with persisted read flags. */
export function deriveAlerts(params: {
  meters: Meter[];
  readings: MeterReading[];
  asOf: string;
  alertRead: Record<string, boolean>;
}): Alert[] {
  const alerts: Alert[] = [];
  for (const meter of params.meters) {
    const forecast = forecastMeter(meter, params.readings, params.asOf);
    if (forecast.projectedCycleUnits > meter.targetUnits) {
      const id = `overrun-${meter.id}-${params.asOf.slice(0, 7)}`;
      alerts.push({
        id,
        meterId: meter.id,
        type: "overrun",
        title: `Predicted overrun — ${meter.name}`,
        body: `Fallback forecast ${forecast.projectedCycleUnits} units vs target ${meter.targetUnits}. Not an ML model.`,
        createdAt: `${params.asOf}T08:00:00`,
        read: Boolean(params.alertRead[id]),
      });
    }

    const { nextReading } = cycleWindow(meter.billingCycleDay, params.asOf);
    const days = daysBetween(params.asOf, nextReading);
    if (days >= 0 && days <= READING_LEAD_DAYS) {
      const id = `reading-${meter.id}-${nextReading}`;
      alerts.push({
        id,
        meterId: meter.id,
        type: "reading_date",
        title: `Reading date approaching — ${meter.name}`,
        body: `Scheduled reading day is ${nextReading} (${days} day${days === 1 ? "" : "s"} away).`,
        createdAt: `${params.asOf}T08:05:00`,
        read: Boolean(params.alertRead[id]),
      });
    }
  }
  return alerts.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
