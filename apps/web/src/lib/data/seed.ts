import {
  addCalendarDays,
  PLACEHOLDER_TARIFF,
  round,
  type Appliance,
  type HouseholdUser,
  type LoadSheddingSlot,
  type Meter,
  type MeterReading,
  type ProtectedStatusRecord,
  type TariffConfig,
} from "@billsmart/shared";
import { demoAppliances } from "@/features/overview/demo-data";
import preconHouse42 from "@/lib/data/sample-home-precon-house42.json";

export const DEMO_USER: HouseholdUser = {
  id: "user-demo",
  email: "demo@billsmart.pk",
  name: "Demo household",
  password: "demo1234",
};

export const METER_MAIN = "meter-main";
export const METER_UPPER = "meter-upper";

/** Shown on the dashboard demo badge (Main house = PRECON House42). */
export const PRECON_SAMPLE_HOME_LABEL =
  "Sample home: real readings from the PRECON dataset (dates shifted)";

export interface MockState {
  meters: Meter[];
  readings: MeterReading[];
  appliances: Appliance[];
  tariff: TariffConfig;
  loadShedding: LoadSheddingSlot[];
  protectedHistory: ProtectedStatusRecord[];
  alertRead: Record<string, boolean>;
}

function isoAddDays(iso: string, days: number): string {
  return addCalendarDays(iso, days);
}

/** Deterministic daily kWh for secondary demo meters (weekday / weekend / summer). */
function dailyUnitsFor(iso: string, bias: number): number {
  const [y, m, d] = iso.split("-").map(Number);
  const utc = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1, d ?? 1));
  const dow = utc.getUTCDay();
  const month = utc.getUTCMonth() + 1;
  const weekend = dow === 0 || dow === 6 ? 1.22 : 1;
  const summer = month >= 5 && month <= 9 ? 1.32 : 1;
  const wave = 1 + 0.07 * Math.sin((d ?? 1) / 2);
  return Math.max(1, round(bias * weekend * summer * wave, 1));
}

function buildReadings(
  meterId: string,
  startCumulative: number,
  bias: number,
  from: string,
  to: string,
): MeterReading[] {
  const rows: MeterReading[] = [];
  let cursor = from;
  let cumulative = startCumulative;
  let i = 0;
  while (cursor <= to) {
    if (i > 0) cumulative = round(cumulative + dailyUnitsFor(cursor, bias), 1);
    rows.push({
      id: `r-${meterId}-${cursor}`,
      meterId,
      date: cursor,
      cumulativeUnits: cumulative,
    });
    cursor = isoAddDays(cursor, 1);
    i += 1;
  }
  return rows;
}

/**
 * Build cumulative dial readings from a daily kWh series.
 * `dailyUnits` is oldest → newest; the last value lands on yesterday (`asOf - 1`).
 */
export function buildReadingsFromDailyUnits(
  meterId: string,
  startCumulative: number,
  dailyUnits: number[],
  asOf: string,
): MeterReading[] {
  if (dailyUnits.length === 0) return [];
  const yesterday = isoAddDays(asOf, -1);
  const firstDate = isoAddDays(yesterday, -(dailyUnits.length - 1));
  const baselineDate = isoAddDays(firstDate, -1);
  const rows: MeterReading[] = [
    {
      id: `r-${meterId}-${baselineDate}`,
      meterId,
      date: baselineDate,
      cumulativeUnits: startCumulative,
    },
  ];
  let cumulative = startCumulative;
  for (let i = 0; i < dailyUnits.length; i += 1) {
    const date = isoAddDays(firstDate, i);
    cumulative = round(cumulative + (dailyUnits[i] ?? 0), 2);
    rows.push({
      id: `r-${meterId}-${date}`,
      meterId,
      date,
      cumulativeUnits: cumulative,
    });
  }
  return rows;
}

export function createSeedState(asOf: string): MockState {
  const from = isoAddDays(asOf, -59);
  const meters: Meter[] = [
    {
      id: METER_MAIN,
      name: "Main house",
      connectionType: "domestic",
      billingCycleDay: 6,
      baselineUnits: 180,
      targetUnits: 200,
      createdAt: "2026-01-06",
    },
    {
      id: METER_UPPER,
      name: "Upper portion",
      connectionType: "domestic",
      billingCycleDay: 6,
      baselineUnits: 240,
      targetUnits: 200,
      createdAt: "2026-03-01",
    },
  ];

  const readings = [
    ...buildReadingsFromDailyUnits(
      METER_MAIN,
      48_210,
      preconHouse42.daily_units,
      asOf,
    ),
    ...buildReadings(METER_UPPER, 22_140, 6.55, from, asOf),
  ];

  const appliances: Appliance[] = demoAppliances.map((item) => ({
    ...item,
    meterId: METER_MAIN,
  }));

  const upperExtras: Appliance[] = [
    {
      id: "u1",
      meterId: METER_UPPER,
      name: "Refrigerator",
      wattage: 150,
      hoursPerDay: 24,
      quantity: 1,
      category: "essential",
    },
    {
      id: "u2",
      meterId: METER_UPPER,
      name: "Ceiling fan",
      wattage: 75,
      hoursPerDay: 14,
      quantity: 3,
      category: "essential",
    },
    {
      id: "u3",
      meterId: METER_UPPER,
      name: "LED lights",
      wattage: 12,
      hoursPerDay: 7,
      quantity: 8,
      category: "essential",
    },
    {
      id: "u4",
      meterId: METER_UPPER,
      name: "Air conditioner",
      wattage: 1800,
      hoursPerDay: 7,
      quantity: 1,
      category: "flexible",
    },
    {
      id: "u5",
      meterId: METER_UPPER,
      name: "Water pump",
      wattage: 750,
      hoursPerDay: 1.2,
      quantity: 1,
      category: "essential",
    },
    {
      id: "u6",
      meterId: METER_UPPER,
      name: "Television",
      wattage: 90,
      hoursPerDay: 6,
      quantity: 1,
      category: "flexible",
    },
  ];

  const loadShedding: LoadSheddingSlot[] = [
    {
      id: "ls-1",
      label: "Morning slot",
      dayOfWeek: 1,
      startHour: 9,
      endHour: 11,
      notes: "Typical weekday feeder outage — enter your own times.",
    },
    {
      id: "ls-2",
      label: "Evening slot",
      dayOfWeek: 3,
      startHour: 18,
      endHour: 20,
      notes: "Manual schedule (not from a DISCO feed).",
    },
  ];

  const protectedHistory: ProtectedStatusRecord[] = [
    rec(METER_MAIN, "2026-05", 172, true),
    rec(METER_MAIN, "2026-06", 198, true),
    rec(METER_MAIN, "2026-07", 210, false),
    rec(METER_MAIN, "2026-08", 188, true),
    rec(METER_MAIN, "2026-09", 176, true),
    rec(METER_MAIN, "2026-10", 165, true),
    rec(METER_UPPER, "2026-05", 205, false),
    rec(METER_UPPER, "2026-06", 248, false),
    rec(METER_UPPER, "2026-07", 266, false),
    rec(METER_UPPER, "2026-08", 231, false),
    rec(METER_UPPER, "2026-09", 219, false),
    rec(METER_UPPER, "2026-10", 208, false),
  ];

  return {
    meters,
    readings,
    appliances: [...appliances, ...upperExtras],
    tariff: { ...PLACEHOLDER_TARIFF, slabs: PLACEHOLDER_TARIFF.slabs.map((s) => ({ ...s })) },
    loadShedding,
    protectedHistory,
    alertRead: {},
  };
}

function rec(
  meterId: string,
  periodLabel: string,
  units: number,
  protectedStatus: boolean,
): ProtectedStatusRecord {
  return {
    id: `ps-${meterId}-${periodLabel}`,
    meterId,
    periodLabel,
    units,
    protected: protectedStatus,
  };
}
