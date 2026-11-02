/** Core domain types shared by the web app (and later the API / mobile). */

export type ConnectionType = "domestic" | "commercial";

export type ApplianceCategory = "essential" | "flexible";

export type RiskStatus = "safe" | "warning" | "over";

export type AlertType = "overrun" | "reading_date";

export interface Meter {
  id: string;
  name: string;
  connectionType: ConnectionType;
  /** Day of month on which the DISCO typically reads this meter (1–28). */
  billingCycleDay: number;
  /** Typical units per cycle (planning baseline, not a bill). */
  baselineUnits: number;
  /** Goal to stay under this cycle. Default 200. */
  targetUnits: number;
  createdAt: string;
}

export interface MeterReading {
  id: string;
  meterId: string;
  /** Calendar date the dial was read (YYYY-MM-DD). */
  date: string;
  /** Cumulative units shown on the meter. */
  cumulativeUnits: number;
}

export interface Appliance {
  id: string;
  meterId: string;
  name: string;
  /** User-estimated watts — never auto-detected. */
  wattage: number;
  hoursPerDay: number;
  quantity: number;
  category: ApplianceCategory;
}

export interface DailyConsumption {
  meterId: string;
  date: string;
  units: number;
}

export interface CyclePlan {
  meterId: string;
  essentialUnitsPerDay: number;
  leftoverUnitsPerDay: number;
  scale: number;
  items: Array<{
    applianceId: string;
    name: string;
    category: ApplianceCategory;
    requestedHours: number;
    recommendedHours: number;
    unitsPerDay: number;
  }>;
}

export interface TariffSlab {
  /** Inclusive lower bound (units). */
  minUnits: number;
  /** Inclusive upper bound; null means unbounded. */
  maxUnits: number | null;
  ratePkr: number;
}

export interface TariffConfig {
  id: string;
  name: string;
  currency: "PKR";
  slabs: TariffSlab[];
  fpaPkrPerUnit: number;
  gstPercent: number;
  fixedChargePkr: number;
  /** Always shown next to figures. */
  disclaimer: string;
}

export interface BillBreakdown {
  meterId: string | "combined";
  units: number;
  slabLines: Array<{
    label: string;
    units: number;
    ratePkr: number;
    amountPkr: number;
  }>;
  energyChargePkr: number;
  fpaPkr: number;
  fixedChargePkr: number;
  gstPkr: number;
  totalPkr: number;
  disclaimer: string;
}

export interface ForecastResult {
  meterId: string;
  method: "seven-day-moving-average";
  /** Honest label so this is never shown as an ML model. */
  label: string;
  averageDailyUnits: number;
  projectedCycleUnits: number;
  daily: Array<{ date: string; units: number; kind: "actual" | "forecast" }>;
}

export interface Alert {
  id: string;
  meterId: string;
  type: AlertType;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}

export interface LoadSheddingSlot {
  id: string;
  label: string;
  /** 0 = Sunday … 6 = Saturday. */
  dayOfWeek: number;
  startHour: number;
  endHour: number;
  notes: string;
}

export interface ProtectedStatusRecord {
  id: string;
  meterId: string;
  periodLabel: string;
  units: number;
  /** True when billed units were at or under 200. */
  protected: boolean;
}

export interface HouseholdUser {
  id: string;
  email: string;
  name: string;
  /** Demo-only unsalted hash stand-in; never used in REAL mode. */
  password: string;
}
