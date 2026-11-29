/**
 * Data-source switch. Default is MOCK so the app always runs without a backend.
 * Set NEXT_PUBLIC_USE_MOCK=false (and Supabase env vars) for REAL mode.
 */
export function isMockMode(): boolean {
  const flag = process.env.NEXT_PUBLIC_USE_MOCK;
  if (flag === undefined || flag === "") return true;
  return flag !== "false";
}

export function supabaseConfig(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

const DEFAULT_FORECAST_API_URL = "http://127.0.0.1:8000";

/** Base URL for the FastAPI forecast service (no trailing slash). */
export function forecastApiUrl(): string {
  const raw = process.env.NEXT_PUBLIC_FORECAST_API_URL?.trim();
  if (!raw) return DEFAULT_FORECAST_API_URL;
  return raw.replace(/\/+$/, "");
}
