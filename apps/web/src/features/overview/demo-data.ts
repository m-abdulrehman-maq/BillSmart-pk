import type { Appliance, Meter, MeterReading } from "@billsmart/shared";
import { addCalendarDays, round } from "@billsmart/shared";
import preconHouse42 from "@/lib/data/sample-home-precon-house42.json";

/**
 * Illustrative sample data helpers for the Overview / seed.
 *
 * Main-house daily units come from the public PRECON dataset (LUMS), House42.
 * Dates are shifted so the last value is yesterday relative to `demoAsOf`.
 * Appliances and tariff remain editable demo estimates — not from PRECON.
 */

/** The reference date the static demo readings are calculated against. */
export const demoAsOf = "2026-10-20";

export const demoMeter: Meter = {
  id: "demo-meter-1",
  name: "Main house",
  connectionType: "domestic",
  billingCycleDay: 6,
  baselineUnits: 180,
  targetUnits: 200,
  createdAt: "2026-01-06",
};

/** Cumulative dial readings from PRECON House42 daily kWh (dates shifted). */
export const demoReadings: MeterReading[] = (() => {
  const daily = preconHouse42.daily_units;
  const yesterday = addCalendarDays(demoAsOf, -1);
  const firstDate = addCalendarDays(yesterday, -(daily.length - 1));
  const baselineDate = addCalendarDays(firstDate, -1);
  let cumulative = 48_210;
  const rows: MeterReading[] = [
    {
      id: "r00",
      meterId: demoMeter.id,
      date: baselineDate,
      cumulativeUnits: cumulative,
    },
  ];
  for (let i = 0; i < daily.length; i += 1) {
    const date = addCalendarDays(firstDate, i);
    cumulative = round(cumulative + (daily[i] ?? 0), 2);
    rows.push({
      id: `r${String(i + 1).padStart(2, "0")}`,
      meterId: demoMeter.id,
      date,
      cumulativeUnits: cumulative,
    });
  }
  return rows;
})();

/** Editable appliance estimates for the demo household. */
export const demoAppliances: Appliance[] = [
  { id: "a1", meterId: "demo-meter-1", name: "Refrigerator", wattage: 150, hoursPerDay: 24, quantity: 1, category: "essential" },
  { id: "a2", meterId: "demo-meter-1", name: "Ceiling fan", wattage: 75, hoursPerDay: 12, quantity: 4, category: "essential" },
  { id: "a3", meterId: "demo-meter-1", name: "LED lights", wattage: 12, hoursPerDay: 6, quantity: 10, category: "essential" },
  { id: "a4", meterId: "demo-meter-1", name: "Water pump", wattage: 750, hoursPerDay: 1, quantity: 1, category: "essential" },
  { id: "a5", meterId: "demo-meter-1", name: "Air conditioner", wattage: 1500, hoursPerDay: 5, quantity: 1, category: "flexible" },
  { id: "a6", meterId: "demo-meter-1", name: "Television", wattage: 80, hoursPerDay: 5, quantity: 1, category: "flexible" },
  { id: "a7", meterId: "demo-meter-1", name: "Washing machine", wattage: 500, hoursPerDay: 0.5, quantity: 1, category: "flexible" },
  { id: "a8", meterId: "demo-meter-1", name: "Electric iron", wattage: 1000, hoursPerDay: 0.3, quantity: 1, category: "flexible" },
];
