import type { Appliance, Meter, MeterReading } from "@billsmart/shared";

/**
 * Illustrative sample data for the Overview dashboard.
 *
 * Everything here is clearly-labeled demo content, shown so the shell feels
 * real before persistence and auth exist. Numbers are plausible for a Pakistani
 * household but are NOT real readings, bills, or tariffs. A fixed "as of" date
 * keeps the figures stable regardless of when the app is opened.
 */

/** The reference date the demo cycle is calculated against. */
export const demoAsOf = "2026-10-20";

export const demoMeter: Meter = {
  id: "demo-meter-1",
  name: "Main house",
  connectionType: "domestic",
  billingCycleDay: 6, // readings taken around the 6th each month
  baselineUnits: 300, // typical units per cycle (historical average)
  targetUnits: 260, // goal for this cycle
  createdAt: "2026-01-06",
};

/**
 * Cumulative meter readings for the current cycle (dial values), taken daily
 * from the cycle start. Daily consumption is the difference between readings.
 */
export const demoReadings: MeterReading[] = [
  { id: "r01", meterId: "demo-meter-1", date: "2026-10-06", cumulativeUnits: 48210 },
  { id: "r02", meterId: "demo-meter-1", date: "2026-10-07", cumulativeUnits: 48219 },
  { id: "r03", meterId: "demo-meter-1", date: "2026-10-08", cumulativeUnits: 48230 },
  { id: "r04", meterId: "demo-meter-1", date: "2026-10-09", cumulativeUnits: 48238 },
  { id: "r05", meterId: "demo-meter-1", date: "2026-10-10", cumulativeUnits: 48248 },
  { id: "r06", meterId: "demo-meter-1", date: "2026-10-11", cumulativeUnits: 48260 },
  { id: "r07", meterId: "demo-meter-1", date: "2026-10-12", cumulativeUnits: 48269 },
  { id: "r08", meterId: "demo-meter-1", date: "2026-10-13", cumulativeUnits: 48279 },
  { id: "r09", meterId: "demo-meter-1", date: "2026-10-14", cumulativeUnits: 48287 },
  { id: "r10", meterId: "demo-meter-1", date: "2026-10-15", cumulativeUnits: 48298 },
  { id: "r11", meterId: "demo-meter-1", date: "2026-10-16", cumulativeUnits: 48308 },
  { id: "r12", meterId: "demo-meter-1", date: "2026-10-17", cumulativeUnits: 48317 },
  { id: "r13", meterId: "demo-meter-1", date: "2026-10-18", cumulativeUnits: 48329 },
  { id: "r14", meterId: "demo-meter-1", date: "2026-10-19", cumulativeUnits: 48338 },
  { id: "r15", meterId: "demo-meter-1", date: "2026-10-20", cumulativeUnits: 48349 },
];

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
