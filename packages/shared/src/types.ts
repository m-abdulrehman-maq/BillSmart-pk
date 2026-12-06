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

export type ForecastMethod =
  | "seven-day-moving-average"
  | "shared_random_forest"
  | "recent_average_fallback"
  | "appliance_estimate";

export interface ForecastResult {
  meterId: string;
  method: ForecastMethod;
  /** Honest label so local fallback is never shown as an ML model. */
  label: string;
  averageDailyUnits: number;
  projectedCycleUnits: number;
  daily: Array<{ date: string; units: number; kind: "actual" | "forecast" }>;
}

/** GET /health */
export interface ForecastHealthResponse {
  status: string;
  model_loaded: boolean;
  model_info: Record<string, unknown>;
}

/** Appliance payload accepted by the forecast service. */
export interface ForecastApplianceInput {
  name: string;
  watts: number;
  hours_per_day: number;
  quantity: number;
}

/** POST /v1/estimate/appliances */
export interface ApplianceEstimateResponse {
  units_per_day: number;
  units_per_30_days: number;
  per_appliance: Array<{ name: string; units_per_day: number }>;
}

/** POST /v1/forecast/daily */
export interface DailyForecastResponse {
  method: "shared_random_forest" | "recent_average_fallback";
  predictions: Array<{ date: string; units: number }>;
}

export type MonthProjectionStage = "A" | "B" | "C";

export type MonthProjectionStatus =
  | "on_track"
  | "notice"
  | "over"
  | "already_over";

/** POST /v1/month/projection */
export interface MonthProjectionResponse {
  stage: MonthProjectionStage;
  days_in_month: number;
  days_recorded: number;
  days_left: number;
  units_so_far: number;
  daily_rate_used: number;
  projected_month_total: number;
  target_units: number;
  notice_at_units: number;
  status: MonthProjectionStatus;
  estimated_date_target_is_crossed: string | null;
  daily_budget_to_stay_under_target: number | null;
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
