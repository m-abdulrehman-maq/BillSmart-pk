import type {
  Appliance,
  CyclePlan,
  DailyConsumption,
  MeterReading,
  RiskStatus,
} from "./types";

export function round(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

/** Parse a YYYY-MM-DD string into numeric parts (timezone-independent). */
export function parseIso(iso: string): { y: number; m: number; d: number } {
  const [y, m, d] = iso.split("-").map(Number);
  return { y: y ?? 1970, m: m ?? 1, d: d ?? 1 };
}

export function formatIso(y: number, m: number, d: number): string {
  const mm = String(m).padStart(2, "0");
  const dd = String(d).padStart(2, "0");
  return `${y}-${mm}-${dd}`;
}

export function daysBetween(a: string, b: string): number {
  const pa = parseIso(a);
  const pb = parseIso(b);
  const start = Date.UTC(pa.y, pa.m - 1, pa.d);
  const end = Date.UTC(pb.y, pb.m - 1, pb.d);
  return Math.round((end - start) / 86_400_000);
}

export function addCalendarMonths(iso: string, months: number): string {
  const { y, m, d } = parseIso(iso);
  const dt = new Date(Date.UTC(y, m - 1 + months, d));
  return dt.toISOString().slice(0, 10);
}

export function addCalendarDays(iso: string, days: number): string {
  const { y, m, d } = parseIso(iso);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/**
 * Current billing window for a meter: from this cycle's reading day up to
 * (but not including) the next reading day.
 */
export function cycleWindow(
  billingCycleDay: number,
  asOf: string,
): { start: string; nextReading: string } {
  const day = Math.min(28, Math.max(1, Math.round(billingCycleDay)));
  const { y, m, d } = parseIso(asOf);
  const thisMonthDay = Math.min(day, daysInMonth(y, m));
  const startThisMonth = formatIso(y, m, thisMonthDay);

  if (d >= thisMonthDay) {
    return {
      start: startThisMonth,
      nextReading: addCalendarMonths(startThisMonth, 1),
    };
  }

  const prev = m === 1 ? { y: y - 1, m: 12 } : { y, m: m - 1 };
  const prevDay = Math.min(day, daysInMonth(prev.y, prev.m));
  const start = formatIso(prev.y, prev.m, prevDay);
  return { start, nextReading: startThisMonth };
}

/** kWh/day from wattage × hours × quantity. */
export function applianceDailyUnits(appliance: Appliance): number {
  return round(
    (appliance.wattage * appliance.hoursPerDay * appliance.quantity) / 1000,
    3,
  );
}

export function totalApplianceDailyUnits(list: Appliance[]): number {
  return round(
    list.reduce((sum, item) => sum + applianceDailyUnits(item), 0),
    3,
  );
}

export function dailyConsumptionFromReadings(
  readings: MeterReading[],
): DailyConsumption[] {
  const sorted = [...readings].sort((a, b) => a.date.localeCompare(b.date));
  const out: DailyConsumption[] = [];
  for (let i = 1; i < sorted.length; i += 1) {
    const prev = sorted[i - 1];
    const curr = sorted[i];
    if (!prev || !curr) continue;
    if (prev.meterId !== curr.meterId) continue;
    out.push({
      meterId: curr.meterId,
      date: curr.date,
      units: round(curr.cumulativeUnits - prev.cumulativeUnits, 3),
    });
  }
  return out;
}

export function totalUnits(series: DailyConsumption[]): number {
  return round(
    series.reduce((sum, point) => sum + point.units, 0),
    3,
  );
}

export function averageDailyUnits(series: DailyConsumption[]): number {
  if (series.length === 0) return 0;
  return round(totalUnits(series) / series.length, 2);
}

export function remainingToTarget(target: number, used: number): number {
  return round(target - used, 2);
}

export function suggestedDailyUnits(
  target: number,
  used: number,
  daysRemaining: number,
): number {
  if (daysRemaining <= 0) return 0;
  return round(Math.max(0, (target - used) / daysRemaining), 2);
}

export function projectCycleUnits(
  used: number,
  avgDaily: number,
  daysRemaining: number,
): number {
  return round(used + avgDaily * Math.max(0, daysRemaining), 2);
}

export function riskStatus(
  used: number,
  target: number,
  projected: number,
): RiskStatus {
  if (used > target) return "over";
  if (projected > target) return "warning";
  return "safe";
}

export function movingAverage(values: number[], window = 7): number {
  if (values.length === 0) return 0;
  const slice = values.slice(-window);
  const sum = slice.reduce((acc, n) => acc + n, 0);
  return round(sum / slice.length, 2);
}

/**
 * Reserve essential appliance units first, then scale flexible hours so they
 * fit the leftover daily budget.
 */
export function planCycle(params: {
  meterId: string;
  suggestedDailyUnits: number;
  appliances: Appliance[];
}): CyclePlan {
  const essential = params.appliances.filter((a) => a.category === "essential");
  const flexible = params.appliances.filter((a) => a.category === "flexible");
  const essentialUnitsPerDay = totalApplianceDailyUnits(essential);
  const leftoverUnitsPerDay = round(
    params.suggestedDailyUnits - essentialUnitsPerDay,
    3,
  );
  const requestedFlexible = totalApplianceDailyUnits(flexible);
  let scale = 0;
  if (leftoverUnitsPerDay <= 0) {
    scale = 0;
  } else if (requestedFlexible <= leftoverUnitsPerDay) {
    scale = 1;
  } else if (requestedFlexible > 0) {
    scale = leftoverUnitsPerDay / requestedFlexible;
  }

  const items = params.appliances.map((appliance) => {
    const requestedHours = appliance.hoursPerDay;
    const recommendedHours =
      appliance.category === "essential"
        ? requestedHours
        : round(requestedHours * scale, 2);
    const planned: Appliance = { ...appliance, hoursPerDay: recommendedHours };
    return {
      applianceId: appliance.id,
      name: appliance.name,
      category: appliance.category,
      requestedHours,
      recommendedHours,
      unitsPerDay: applianceDailyUnits(planned),
    };
  });

  return {
    meterId: params.meterId,
    essentialUnitsPerDay,
    leftoverUnitsPerDay,
    scale: round(scale, 3),
    items,
  };
}
