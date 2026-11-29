import {
  applianceEstimateResponseSchema,
  dailyForecastResponseSchema,
  forecastHealthSchema,
  monthProjectionResponseSchema,
  type ApplianceEstimateResponse,
  type DailyForecastResponse,
  type ForecastApplianceInput,
  type ForecastHealthResponse,
  type MonthProjectionResponse,
} from "@billsmart/shared";
import { forecastApiUrl } from "@/lib/data/env";

const TIMEOUT_MS = 5_000;

export class ForecastApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ForecastApiError";
    this.status = status;
  }
}

type ZodLike<T> = { safeParse: (data: unknown) => { success: true; data: T } | { success: false } };

async function request<T>(
  path: string,
  init: RequestInit,
  schema: ZodLike<T>,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${forecastApiUrl()}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...init.headers,
      },
    });
    let body: unknown = null;
    const text = await response.text();
    if (text) {
      try {
        body = JSON.parse(text) as unknown;
      } catch {
        throw new ForecastApiError(
          `Forecast service returned invalid JSON (${response.status}).`,
          response.status,
        );
      }
    }
    if (!response.ok) {
      const detail =
        body &&
        typeof body === "object" &&
        "detail" in body &&
        (body as { detail: unknown }).detail !== undefined
          ? formatDetail((body as { detail: unknown }).detail)
          : `Forecast service error (${response.status}).`;
      throw new ForecastApiError(detail, response.status);
    }
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      throw new ForecastApiError("Forecast service response failed validation.");
    }
    return parsed.data;
  } catch (err) {
    if (err instanceof ForecastApiError) throw err;
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ForecastApiError("Forecast service timed out.");
    }
    throw new ForecastApiError(
      err instanceof Error ? err.message : "Forecast service unreachable.",
    );
  } finally {
    clearTimeout(timer);
  }
}

function formatDetail(detail: unknown): string {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item) =>
        item && typeof item === "object" && "msg" in item
          ? String((item as { msg: unknown }).msg)
          : JSON.stringify(item),
      )
      .join("; ");
  }
  try {
    return JSON.stringify(detail);
  } catch {
    return "Forecast service rejected the request.";
  }
}

export function health(): Promise<ForecastHealthResponse> {
  return request("/health", { method: "GET" }, forecastHealthSchema);
}

export function estimateAppliances(
  appliances: ForecastApplianceInput[],
): Promise<ApplianceEstimateResponse> {
  return request(
    "/v1/estimate/appliances",
    {
      method: "POST",
      body: JSON.stringify({ appliances }),
    },
    applianceEstimateResponseSchema,
  );
}

export function forecastDaily(input: {
  recent_daily_units: number[];
  last_date: string;
  days?: number;
}): Promise<DailyForecastResponse> {
  return request(
    "/v1/forecast/daily",
    {
      method: "POST",
      body: JSON.stringify({
        recent_daily_units: input.recent_daily_units,
        last_date: input.last_date,
        days: input.days ?? 7,
      }),
    },
    dailyForecastResponseSchema,
  );
}

export function monthProjection(input: {
  month_start: string;
  daily_units_so_far: number[];
  target_units?: number;
  notice_margin?: number;
  appliances?: ForecastApplianceInput[];
}): Promise<MonthProjectionResponse> {
  return request(
    "/v1/month/projection",
    {
      method: "POST",
      body: JSON.stringify({
        month_start: input.month_start,
        daily_units_so_far: input.daily_units_so_far,
        target_units: input.target_units ?? 200,
        notice_margin: input.notice_margin ?? 0.95,
        appliances: input.appliances,
      }),
    },
    monthProjectionResponseSchema,
  );
}
