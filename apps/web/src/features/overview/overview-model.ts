import {
  applianceDailyUnits,
  averageDailyUnits,
  dailyConsumptionFromReadings,
  projectCycleUnits,
  remainingToTarget,
  round,
  suggestedDailyUnits,
  totalApplianceDailyUnits,
  totalUnits,
  type Appliance,
  type DailyConsumption,
  type Meter,
  type MeterReading,
} from "@billsmart/shared";

/** Parse a YYYY-MM-DD string into numeric parts (timezone-independent). */
function parseIso(iso: string): { y: number; m: number; d: number } {
  const [y, m, d] = iso.split("-").map(Number);
  return { y: y ?? 1970, m: m ?? 1, d: d ?? 1 };
}

/**
 * Days between two ISO dates (YYYY-MM-DD), b − a, as a whole number.
 * Uses UTC consistently so it never shifts with the local timezone.
 */
function daysBetween(a: string, b: string): number {
  const pa = parseIso(a);
  const pb = parseIso(b);
  const start = Date.UTC(pa.y, pa.m - 1, pa.d);
  const end = Date.UTC(pb.y, pb.m - 1, pb.d);
  return Math.round((end - start) / 86_400_000);
}

/** The same calendar day one month later (month length normalized by Date). */
function addOneMonth(iso: string): string {
  const { y, m, d } = parseIso(iso);
  // Build and read in UTC so the returned date matches the input's calendar day.
  return new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
}

export interface ApplianceShare {
  appliance: Appliance;
  unitsPerDay: number;
}

export interface OverviewModel {
  meter: Meter;
  series: DailyConsumption[];
  unitsUsed: number;
  avgDailyUnits: number;
  daysElapsed: number;
  daysRemaining: number;
  nextReadingDate: string;
  remainingToTarget: number;
  suggestedDailyUnits: number;
  projectedCycleUnits: number;
  /** projected ÷ target, as a fraction (1 = exactly on target). */
  projectedVsTarget: number;
  essentialUnitsPerDay: number;
  flexibleUnitsPerDay: number;
  applianceShares: ApplianceShare[];
}

/**
 * Pure transform: turn raw demo (or real) records into everything the Overview
 * page renders. All figures are planning estimates, not official billing.
 */
export function buildOverviewModel(params: {
  meter: Meter;
  readings: MeterReading[];
  appliances: Appliance[];
  asOf: string;
}): OverviewModel {
  const { meter, readings, appliances, asOf } = params;

  const series = dailyConsumptionFromReadings(readings);
  const unitsUsed = totalUnits(series);

  const sortedReadings = [...readings].sort((a, b) =>
    a.date.localeCompare(b.date),
  );
  const cycleStart = sortedReadings[0]?.date ?? asOf;
  const nextReadingDate = addOneMonth(cycleStart);

  const daysElapsed = Math.max(0, daysBetween(cycleStart, asOf));
  const daysRemaining = Math.max(0, daysBetween(asOf, nextReadingDate));

  // Average daily pace from actual elapsed days (robust to irregular reading
  // intervals). Falls back to the per-reading average if no days have elapsed.
  const avgDaily =
    daysElapsed > 0
      ? round(unitsUsed / daysElapsed, 2)
      : averageDailyUnits(series);

  const projected = projectCycleUnits(unitsUsed, avgDaily, daysRemaining);

  const essentialUnitsPerDay = totalApplianceDailyUnits(
    appliances.filter((a) => a.category === "essential"),
  );
  const flexibleUnitsPerDay = totalApplianceDailyUnits(
    appliances.filter((a) => a.category === "flexible"),
  );

  const applianceShares: ApplianceShare[] = appliances
    .map((appliance) => ({
      appliance,
      unitsPerDay: applianceDailyUnits(appliance),
    }))
    .sort((a, b) => b.unitsPerDay - a.unitsPerDay);

  return {
    meter,
    series,
    unitsUsed,
    avgDailyUnits: avgDaily,
    daysElapsed,
    daysRemaining,
    nextReadingDate,
    remainingToTarget: remainingToTarget(meter.targetUnits, unitsUsed),
    suggestedDailyUnits: suggestedDailyUnits(
      meter.targetUnits,
      unitsUsed,
      daysRemaining,
    ),
    projectedCycleUnits: projected,
    projectedVsTarget:
      meter.targetUnits > 0 ? round(projected / meter.targetUnits, 2) : 0,
    essentialUnitsPerDay,
    flexibleUnitsPerDay,
    applianceShares,
  };
}
