"use client";

import { useEffect, useState } from "react";
import type { Appliance, Meter, MeterReading } from "@billsmart/shared";
import {
  getLiveDailyForecast,
  getLiveMonthProjection,
  mapProjectionStatusToRisk,
  type LiveDailyForecast,
  type LiveMonthProjection,
} from "@/lib/data/forecast-live";

export interface MeterForecastState {
  ready: boolean;
  projection: LiveMonthProjection | null;
  daily: LiveDailyForecast | null;
}

export function useMeterForecast(params: {
  meter: Meter | undefined;
  readings: MeterReading[];
  appliances: Appliance[];
  asOf: string;
}): MeterForecastState {
  const { meter, readings, appliances, asOf } = params;
  const [projection, setProjection] = useState<LiveMonthProjection | null>(
    null,
  );
  const [daily, setDaily] = useState<LiveDailyForecast | null>(null);
  const [ready, setReady] = useState(false);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  useEffect(() => {
    if (!meter) return;
    const meterId = meter.id;
    let cancelled = false;
    const meterAppliances = appliances.filter((a) => a.meterId === meterId);
    void (async () => {
      const [proj, day] = await Promise.all([
        getLiveMonthProjection({
          meter,
          readings,
          appliances: meterAppliances,
          asOf,
        }),
        getLiveDailyForecast({
          meter,
          readings,
          appliances: meterAppliances,
          asOf,
        }),
      ]);
      if (cancelled) return;
      setProjection(proj);
      setDaily(day);
      setLoadedFor(meterId);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [meter, readings, appliances, asOf]);

  if (!meter) {
    return { ready: true, projection: null, daily: null };
  }

  return {
    ready: ready && loadedFor === meter.id,
    projection: loadedFor === meter.id ? projection : null,
    daily: loadedFor === meter.id ? daily : null,
  };
}

export { mapProjectionStatusToRisk };
