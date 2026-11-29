import {
  addCalendarDays,
  applianceDailyUnits,
  dailyConsumptionFromReadings,
  daysBetween,
  parseIso,
  projectCycleUnits,
  round,
  suggestedDailyUnits,
  totalApplianceDailyUnits,
  totalUnits,
  type Appliance,
  type ApplianceEstimateResponse,
  type ForecastApplianceInput,
  type ForecastResult,
  type Meter,
  type MeterReading,
  type MonthProjectionResponse,
  type MonthProjectionStatus,
  type RiskStatus,
} from "@billsmart/shared";
import { forecastMeter } from "@/lib/data/forecast";
import {
  estimateAppliances,
  forecastDaily,
  ForecastApiError,
  monthProjection,
} from "@/lib/data/forecast-client";

export const LOCAL_SOURCE_LABEL = "Local estimate (forecast service offline)";
export const AI_FORECAST_LABEL = "AI forecast";
export const APPLIANCE_ESTIMATE_LABEL = "Appliance estimate";
export const LIVE_PROJECTION_LABEL = "Live projection";
export const NEEDS_14_DAYS_MESSAGE = "Needs 14 days of readings";

export type ForecastSourceKind = "api" | "local";

export function toForecastAppliances(
  appliances: Appliance[],
): ForecastApplianceInput[] {
  return appliances.map((a) => ({
    name: a.name,
    watts: a.wattage,
    hours_per_day: a.hoursPerDay,
    quantity: a.quantity,
  }));
}

export function mapProjectionStatusToRisk(
  status: MonthProjectionStatus,
): RiskStatus {
  if (status === "on_track") return "safe";
  if (status === "notice") return "warning";
  return "over";
}

/** Badge for /v1/month/projection (not the Random Forest daily model). */
export function monthProjectionBadgeLabel(params: {
  source: ForecastSourceKind;
  stage: MonthProjectionResponse["stage"];
}): string {
  if (params.source === "local") return LOCAL_SOURCE_LABEL;
  if (params.stage === "A") return APPLIANCE_ESTIMATE_LABEL;
  return LIVE_PROJECTION_LABEL;
}

/** Badge for /v1/forecast/daily chart series. */
export function dailyForecastBadgeLabel(params: {
  source: ForecastSourceKind;
  method?: string;
}): string {
  if (params.source === "local") return LOCAL_SOURCE_LABEL;
  if (params.method === "shared_random_forest") return AI_FORECAST_LABEL;
  if (params.method === "recent_average_fallback") {
    return "Recent average forecast";
  }
  return LIVE_PROJECTION_LABEL;
}

function monthStartFromAsOf(asOf: string): string {
  const { y, m } = parseIso(asOf);
  const mm = String(m).padStart(2, "0");
  return `${y}-${mm}-01`;
}

function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** Daily units recorded so far in the calendar month of `asOf`. */
export function dailyUnitsSoFarThisMonth(
  meterId: string,
  readings: MeterReading[],
  asOf: string,
): number[] {
  const start = monthStartFromAsOf(asOf);
  const meterReadings = readings
    .filter((r) => r.meterId === meterId)
    .sort((a, b) => a.date.localeCompare(b.date));
  const series = dailyConsumptionFromReadings(meterReadings).filter(
    (p) => p.date >= start && p.date <= asOf,
  );
  return series.map((p) => p.units);
}

function localMonthProjection(params: {
  meter: Meter;
  readings: MeterReading[];
  appliances: Appliance[];
  asOf: string;
}): MonthProjectionResponse {
  const { meter, readings, appliances, asOf } = params;
  const { y, m } = parseIso(asOf);
  const nDays = daysInMonth(y, m);
  const soFar = dailyUnitsSoFarThisMonth(meter.id, readings, asOf);
  const k = soFar.length;
  const known = round(
    soFar.reduce((sum, n) => sum + n, 0),
    1,
  );
  const left = Math.max(0, nDays - k);
  const applianceRate = totalApplianceDailyUnits(appliances);
  let stage: MonthProjectionResponse["stage"];
  let rate: number;
  if (k >= 7) {
    stage = "C";
    rate = round(soFar.slice(-7).reduce((a, b) => a + b, 0) / Math.min(7, k), 2);
  } else if (k >= 1 && applianceRate > 0) {
    stage = "B";
    const w = k / (k + 14);
    const mean = soFar.reduce((a, b) => a + b, 0) / k;
    rate = round(w * mean + (1 - w) * applianceRate, 2);
  } else if (k >= 1) {
    stage = "B";
    rate = round(soFar.reduce((a, b) => a + b, 0) / k, 2);
  } else {
    stage = "A";
    rate = applianceRate;
  }
  const projected = round(known + rate * left, 1);
  const target = meter.targetUnits;
  const noticeAt = round(0.95 * target, 1);
  let status: MonthProjectionStatus;
  if (known > target) status = "already_over";
  else if (projected > target) status = "over";
  else if (projected > noticeAt) status = "notice";
  else status = "on_track";

  let cross: string | null = null;
  if (known <= target && rate > 0 && projected > target) {
    const d = Math.ceil((target - known) / rate);
    cross = addCalendarDays(asOf, d);
  }

  return {
    stage,
    days_in_month: nDays,
    days_recorded: k,
    days_left: left,
    units_so_far: known,
    daily_rate_used: rate,
    projected_month_total: projected,
    target_units: target,
    notice_at_units: noticeAt,
    status,
    estimated_date_target_is_crossed: cross,
    daily_budget_to_stay_under_target:
      left > 0 ? round(Math.max(target - known, 0) / left, 2) : null,
  };
}

function localApplianceEstimate(
  appliances: Appliance[],
): ApplianceEstimateResponse {
  const per = appliances.map((a) => ({
    name: a.name,
    units_per_day: applianceDailyUnits(a),
  }));
  const unitsPerDay = round(
    per.reduce((sum, row) => sum + row.units_per_day, 0),
    2,
  );
  return {
    units_per_day: unitsPerDay,
    units_per_30_days: round(unitsPerDay * 30, 1),
    per_appliance: per,
  };
}

export interface LiveMonthProjection {
  data: MonthProjectionResponse;
  source: ForecastSourceKind;
  label: string;
}

export async function getLiveMonthProjection(params: {
  meter: Meter;
  readings: MeterReading[];
  appliances: Appliance[];
  asOf: string;
}): Promise<LiveMonthProjection> {
  const soFar = dailyUnitsSoFarThisMonth(
    params.meter.id,
    params.readings,
    params.asOf,
  );
  const appliances = toForecastAppliances(params.appliances);
  try {
    if (soFar.length === 0 && appliances.length === 0) {
      throw new ForecastApiError("No readings or appliances for projection.");
    }
    const data = await monthProjection({
      month_start: monthStartFromAsOf(params.asOf),
      daily_units_so_far: soFar,
      target_units: params.meter.targetUnits || 200,
      appliances: appliances.length > 0 ? appliances : undefined,
    });
    return {
      data,
      source: "api",
      label: monthProjectionBadgeLabel({ source: "api", stage: data.stage }),
    };
  } catch {
    const data = localMonthProjection(params);
    return { data, source: "local", label: LOCAL_SOURCE_LABEL };
  }
}

export interface LiveApplianceEstimate {
  data: ApplianceEstimateResponse;
  source: ForecastSourceKind;
  label: string;
}

export async function getLiveApplianceEstimate(
  appliances: Appliance[],
): Promise<LiveApplianceEstimate> {
  if (appliances.length === 0) {
    return {
      data: { units_per_day: 0, units_per_30_days: 0, per_appliance: [] },
      source: "local",
      label: LOCAL_SOURCE_LABEL,
    };
  }
  try {
    const data = await estimateAppliances(toForecastAppliances(appliances));
    return { data, source: "api", label: APPLIANCE_ESTIMATE_LABEL };
  } catch {
    return {
      data: localApplianceEstimate(appliances),
      source: "local",
      label: LOCAL_SOURCE_LABEL,
    };
  }
}

export interface LiveDailyForecast {
  /** Combined actual + forecast series for the chart. */
  daily: ForecastResult["daily"];
  method: ForecastResult["method"];
  label: string;
  source: ForecastSourceKind;
  /** True when fewer than 14 daily points — chart should show the needs message. */
  needsMoreReadings: boolean;
  averageDailyUnits: number;
  projectedCycleUnits: number;
}

export async function getLiveDailyForecast(params: {
  meter: Meter;
  readings: MeterReading[];
  appliances: Appliance[];
  asOf: string;
}): Promise<LiveDailyForecast> {
  const local = forecastMeter(params.meter, params.readings, params.asOf);
  const meterReadings = params.readings
    .filter((r) => r.meterId === params.meter.id)
    .sort((a, b) => a.date.localeCompare(b.date));
  const series = dailyConsumptionFromReadings(meterReadings);
  const recent = series.slice(-Math.max(14, series.length));
  const recentUnits = recent.map((p) => p.units);

  if (recentUnits.length < 14) {
    const applianceRate = totalApplianceDailyUnits(params.appliances);
    const actual = local.daily.filter((p) => p.kind === "actual");
    const forecastDays = local.daily.filter((p) => p.kind === "forecast");
    const rate = applianceRate > 0 ? applianceRate : local.averageDailyUnits;
    const filled =
      forecastDays.length > 0
        ? forecastDays.map((p) => ({
            ...p,
            units: rate,
          }))
        : Array.from({ length: 7 }, (_, i) => ({
            date: addCalendarDays(params.asOf, i + 1),
            units: rate,
            kind: "forecast" as const,
          }));
    const used = totalUnits(series);
    return {
      daily: [...actual, ...filled],
      method: "appliance_estimate",
      label: NEEDS_14_DAYS_MESSAGE,
      source: "local",
      needsMoreReadings: true,
      averageDailyUnits: rate,
      projectedCycleUnits: projectCycleUnits(
        used,
        rate,
        Math.max(0, daysBetween(params.asOf, local.daily.at(-1)?.date ?? params.asOf)),
      ),
    };
  }

  const lastDate = recent[recent.length - 1]?.date ?? params.asOf;
  try {
    const api = await forecastDaily({
      recent_daily_units: recentUnits,
      last_date: lastDate,
      days: 7,
    });
    const actual = local.daily.filter((p) => p.kind === "actual");
    const forecastPoints = api.predictions.map((p) => ({
      date: p.date,
      units: p.units,
      kind: "forecast" as const,
    }));
    const avg =
      forecastPoints.length > 0
        ? round(
            forecastPoints.reduce((s, p) => s + p.units, 0) /
              forecastPoints.length,
            2,
          )
        : local.averageDailyUnits;
    return {
      daily: [...actual, ...forecastPoints],
      method: api.method,
      label: dailyForecastBadgeLabel({ source: "api", method: api.method }),
      source: "api",
      needsMoreReadings: false,
      averageDailyUnits: avg,
      projectedCycleUnits: projectCycleUnits(
        totalUnits(series.filter((p) => p.date <= params.asOf)),
        avg,
        forecastPoints.length,
      ),
    };
  } catch {
    return {
      daily: local.daily,
      method: local.method,
      label: LOCAL_SOURCE_LABEL,
      source: "local",
      needsMoreReadings: false,
      averageDailyUnits: local.averageDailyUnits,
      projectedCycleUnits: local.projectedCycleUnits,
    };
  }
}

/** Map projection + optional daily into the legacy ForecastResult shape. */
export function toForecastResult(
  meterId: string,
  daily: LiveDailyForecast,
  projected: number,
): ForecastResult {
  return {
    meterId,
    method: daily.method,
    label: daily.label,
    averageDailyUnits: daily.averageDailyUnits,
    projectedCycleUnits: projected,
    daily: daily.daily,
  };
}

export function localSuggestedBudget(
  target: number,
  used: number,
  daysLeft: number,
): number {
  return suggestedDailyUnits(target, used, daysLeft);
}
