import { PLACEHOLDER_TARIFF } from "@billsmart/shared";
import type { MockState } from "@/lib/data/seed";

const empty: MockState = {
  meters: [],
  readings: [],
  appliances: [],
  tariff: {
    ...PLACEHOLDER_TARIFF,
    slabs: PLACEHOLDER_TARIFF.slabs.map((s) => ({ ...s })),
  },
  loadShedding: [],
  protectedHistory: [],
  alertRead: {},
};

let memory: MockState = empty;
const listeners = new Set<() => void>();

const ALERT_READ_KEY = "billsmart.real.alertRead";

function readAlertFlags(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(ALERT_READ_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, boolean>;
  } catch {
    return {};
  }
}

function writeAlertFlags(flags: Record<string, boolean>): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ALERT_READ_KEY, JSON.stringify(flags));
}

export function getRealState(): MockState {
  return memory;
}

export function setRealState(next: MockState): void {
  memory = next;
  listeners.forEach((fn) => fn());
}

export function patchRealState(patch: Partial<MockState>): MockState {
  const next = { ...memory, ...patch };
  if (patch.alertRead) writeAlertFlags(patch.alertRead);
  setRealState(next);
  return next;
}

export function replaceRealHouseholdData(
  data: Pick<MockState, "meters" | "readings" | "appliances">,
): void {
  setRealState({
    ...memory,
    ...data,
    tariff: memory.tariff.slabs.length
      ? memory.tariff
      : {
          ...PLACEHOLDER_TARIFF,
          slabs: PLACEHOLDER_TARIFF.slabs.map((s) => ({ ...s })),
        },
    alertRead: Object.keys(memory.alertRead).length
      ? memory.alertRead
      : readAlertFlags(),
  });
}

export function resetRealState(): void {
  setRealState({
    ...empty,
    tariff: {
      ...PLACEHOLDER_TARIFF,
      slabs: PLACEHOLDER_TARIFF.slabs.map((s) => ({ ...s })),
    },
    alertRead: readAlertFlags(),
  });
}

export function subscribeRealStore(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function loadRealAlertRead(): Record<string, boolean> {
  return readAlertFlags();
}
