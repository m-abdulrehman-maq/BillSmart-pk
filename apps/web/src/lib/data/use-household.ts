"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { api, isMockMode } from "@/lib/data/api";
import { subscribeMockStore, getMockState } from "@/lib/data/mock-store";
import type { MockState } from "@/lib/data/seed";
import { todayIso } from "@/lib/dates";

const empty: MockState = {
  meters: [],
  readings: [],
  appliances: [],
  tariff: {
    id: "empty",
    name: "",
    currency: "PKR",
    slabs: [],
    fpaPkrPerUnit: 0,
    gstPercent: 0,
    fixedChargePkr: 0,
    disclaimer: "",
  },
  loadShedding: [],
  protectedHistory: [],
  alertRead: {},
};

function subscribe(listener: () => void) {
  return subscribeMockStore(listener);
}

function getSnapshot(): MockState {
  return getMockState();
}

function getServerSnapshot(): MockState {
  return empty;
}

export function useHousehold() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    let cancelled = false;
    async function boot() {
      try {
        if (isMockMode()) {
          await api.listMeters();
        } else {
          await api.listMeters();
        }
        if (!cancelled) setReady(true);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load data.");
          setReady(true);
        }
      }
    }
    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  const reload = useCallback(() => {
    setError(null);
  }, []);

  return {
    ready,
    error,
    asOf: todayIso(),
    mock: isMockMode(),
    ...state,
    reload,
  };
}
