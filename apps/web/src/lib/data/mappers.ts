import type {
  Appliance,
  ConnectionType,
  Meter,
  MeterReading,
  ApplianceCategory,
} from "@billsmart/shared";

/** Raw row shapes from public.* tables (snake_case). */

export interface DbMeter {
  id: string;
  household_id: string;
  name: string;
  connection_type: string;
  billing_cycle_day: number;
  baseline_units: number;
  target_units: number;
  created_at: string;
}

export interface DbReading {
  id: string;
  meter_id: string;
  date: string;
  cumulative_units: number;
}

export interface DbAppliance {
  id: string;
  household_id: string;
  meter_id: string;
  name: string;
  category: string;
  watts: number;
  hours_per_day: number;
  quantity: number;
}

export interface DbHousehold {
  id: string;
  owner_id: string;
  name: string;
  created_at: string;
}

export function mapMeter(row: DbMeter): Meter {
  return {
    id: row.id,
    name: row.name,
    connectionType: row.connection_type as ConnectionType,
    billingCycleDay: Number(row.billing_cycle_day),
    baselineUnits: Number(row.baseline_units),
    targetUnits: Number(row.target_units),
    createdAt: row.created_at.slice(0, 10),
  };
}

export function mapReading(row: DbReading): MeterReading {
  return {
    id: row.id,
    meterId: row.meter_id,
    date: row.date,
    cumulativeUnits: Number(row.cumulative_units),
  };
}

export function mapAppliance(row: DbAppliance): Appliance {
  return {
    id: row.id,
    meterId: row.meter_id,
    name: row.name,
    wattage: Number(row.watts),
    hoursPerDay: Number(row.hours_per_day),
    quantity: Number(row.quantity),
    category: row.category as ApplianceCategory,
  };
}
