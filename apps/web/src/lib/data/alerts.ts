import {
  cycleWindow,
  daysBetween,
  type Alert,
  type Appliance,
  type Meter,
  type MeterReading,
} from "@billsmart/shared";
import { getLiveMonthProjection } from "@/lib/data/forecast-live";

const READING_LEAD_DAYS = 5;

/** Derive in-app alerts; merge with persisted read flags. */
export async function deriveAlerts(params: {
  meters: Meter[];
  readings: MeterReading[];
  appliances?: Appliance[];
  asOf: string;
  alertRead: Record<string, boolean>;
}): Promise<Alert[]> {
  const alerts: Alert[] = [];
  for (const meter of params.meters) {
    const appliances = (params.appliances ?? []).filter(
      (a) => a.meterId === meter.id,
    );
    const { data: projection, label } = await getLiveMonthProjection({
      meter,
      readings: params.readings,
      appliances,
      asOf: params.asOf,
    });

    if (
      projection.status === "notice" ||
      projection.status === "over" ||
      projection.status === "already_over"
    ) {
      const id = `overrun-${meter.id}-${params.asOf.slice(0, 7)}`;
      const statusCopy =
        projection.status === "notice"
          ? "Close to your target"
          : projection.status === "already_over"
            ? "Already over target"
            : "Predicted overrun";
      alerts.push({
        id,
        meterId: meter.id,
        type: "overrun",
        title: `${statusCopy} — ${meter.name}`,
        body: `${label}: projected ${projection.projected_month_total} units vs target ${projection.target_units}.`,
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
