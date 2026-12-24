"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { PLACEHOLDER_TARIFF } from "@billsmart/shared";
import { api, isMockMode } from "@/lib/data/api";
import { hydrateRealApi } from "@/lib/data/real-api";
import {
  getRealState,
  subscribeRealStore,
} from "@/lib/data/real-store";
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
  return isMockMode()
    ? subscribeMockStore(listener)
    : subscribeRealStore(listener);
}

function getSnapshot(): MockState {
  return isMockMode() ? getMockState() : getRealState();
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
          await hydrateRealApi();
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
    if (isMockMode()) return;
    void hydrateRealApi().catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Failed to reload data.");
    });
  }, []);

  return {
    ready,
    error,
    asOf: todayIso(),
    mock: isMockMode(),
    ...state,
    tariff: state.tariff.slabs.length ? state.tariff : PLACEHOLDER_TARIFF,
    reload,
  };
}
