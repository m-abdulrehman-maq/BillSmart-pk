import { estimateBill, PLACEHOLDER_TARIFF } from "@billsmart/shared";
import { supabaseConfig } from "@/lib/data/env";
import { forecastMeter } from "@/lib/data/forecast";
import { ApiError, type DataApi } from "@/lib/data/types";

/**
 * REAL mode talks to Supabase REST when URL + anon key are set.
 * Tables are not migrated yet — calls fail with a clear error until then.
 * Forecast still uses the labelled 7-day moving-average fallback.
 */
function configOrThrow() {
  const cfg = supabaseConfig();
  if (!cfg) {
    throw new ApiError(
      "REAL mode needs NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, or set NEXT_PUBLIC_USE_MOCK=true.",
    );
  }
  return cfg;
}

async function rest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const { url, anonKey } = configOrThrow();
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
  if (!response.ok) {
    throw new ApiError(
      `Supabase request failed (${response.status}). Check migrations and table names.`,
    );
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const realApi: DataApi = {
  listMeters: () => rest("meters?select=*"),
  getMeter: async (id) => {
    const rows = await rest<Array<Record<string, never>>>(
      `meters?id=eq.${id}&select=*`,
    );
    return (rows[0] as never) ?? null;
  },
  createMeter: (input) =>
    rest("meters", { method: "POST", body: JSON.stringify(input) }),
  updateMeter: (id, patch) =>
    rest(`meters?id=eq.${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  deleteMeter: async (id) => {
    await rest(`meters?id=eq.${id}`, { method: "DELETE" });
  },
  listReadings: (meterId) =>
    rest(
      meterId
        ? `meter_readings?meter_id=eq.${meterId}&select=*&order=date.desc`
        : "meter_readings?select=*&order=date.desc",
    ),
  addReading: (input) =>
    rest("meter_readings", { method: "POST", body: JSON.stringify(input) }),
  deleteReading: async (id) => {
    await rest(`meter_readings?id=eq.${id}`, { method: "DELETE" });
  },
  listAppliances: (meterId) =>
    rest(
      meterId
        ? `appliances?meter_id=eq.${meterId}&select=*`
        : "appliances?select=*",
    ),
  createAppliance: (input) =>
    rest("appliances", { method: "POST", body: JSON.stringify(input) }),
  updateAppliance: (id, patch) =>
    rest(`appliances?id=eq.${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  deleteAppliance: async (id) => {
    await rest(`appliances?id=eq.${id}`, { method: "DELETE" });
  },
  getForecast: async (meterId, asOf) => {
    const meter = await realApi.getMeter(meterId);
    if (!meter) throw new ApiError("Meter not found.");
    const readings = await realApi.listReadings(meterId);
    return forecastMeter(meter, readings, asOf);
  },
  getBillEstimate: async (meterId, units) =>
    estimateBill(units, PLACEHOLDER_TARIFF, meterId),
  getTariff: async () => PLACEHOLDER_TARIFF,
  updateTariff: async () => {
    throw new ApiError("Saving tariff in REAL mode needs a tariff table.");
  },
  listAlerts: async () => {
    throw new ApiError("Alerts table is not migrated yet.");
  },
  markAlertRead: async () => {
    throw new ApiError("Alerts table is not migrated yet.");
  },
  markAllAlertsRead: async () => {
    throw new ApiError("Alerts table is not migrated yet.");
  },
  listLoadShedding: () => rest("load_shedding?select=*"),
  upsertLoadShedding: (slot) =>
    rest("load_shedding", { method: "POST", body: JSON.stringify(slot) }),
  deleteLoadShedding: async (id) => {
    await rest(`load_shedding?id=eq.${id}`, { method: "DELETE" });
  },
  listProtectedHistory: (meterId) =>
    rest(
      meterId
        ? `protected_status?meter_id=eq.${meterId}&select=*`
        : "protected_status?select=*",
    ),
  loadDemoData: async () => {
    throw new ApiError("Demo seed is mock-only.");
  },
  resetDemoData: async () => {
    throw new ApiError("Demo reset is mock-only.");
  },
};
