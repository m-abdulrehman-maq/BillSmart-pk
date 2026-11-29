import type { MockState } from "@/lib/data/seed";
import { createSeedState, DEMO_USER } from "@/lib/data/seed";
import { todayIso } from "@/lib/dates";
import type { HouseholdUser } from "@billsmart/shared";

/** Bumped when seed shape/source changes so stale localStorage is replaced. */
const STATE_KEY = "billsmart.mock.v2";
const USERS_KEY = "billsmart.users.v1";
const THEME_KEY = "billsmart.theme";

let memory: MockState | null = null;
const listeners = new Set<() => void>();

function canUseDom(): boolean {
  return typeof window !== "undefined";
}

function readJson<T>(key: string, fallback: T): T {
  if (!canUseDom()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (!canUseDom()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function hydrateMockStore(): MockState {
  if (memory) return memory;
  const seeded = createSeedState(todayIso());
  memory = readJson<MockState>(STATE_KEY, seeded);
  if (!readJson<HouseholdUser[] | null>(USERS_KEY, null)) {
    writeJson(USERS_KEY, [DEMO_USER]);
  }
  return memory;
}

export function getMockState(): MockState {
  return hydrateMockStore();
}

export function setMockState(next: MockState): void {
  memory = next;
  writeJson(STATE_KEY, next);
  listeners.forEach((fn) => fn());
}

export function patchMockState(patch: Partial<MockState>): MockState {
  const current = getMockState();
  const next = { ...current, ...patch };
  setMockState(next);
  return next;
}

export function resetMockState(): MockState {
  const next = createSeedState(todayIso());
  setMockState(next);
  writeJson(USERS_KEY, [DEMO_USER]);
  return next;
}

export function subscribeMockStore(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function listUsers(): HouseholdUser[] {
  hydrateMockStore();
  return readJson<HouseholdUser[]>(USERS_KEY, [DEMO_USER]);
}

export function saveUsers(users: HouseholdUser[]): void {
  writeJson(USERS_KEY, users);
}

export function getThemePreference(): "light" | "dark" {
  if (!canUseDom()) return "light";
  const stored = window.localStorage.getItem(THEME_KEY);
  if (stored === "dark" || stored === "light") return stored;
  return "light";
}

export function setThemePreference(theme: "light" | "dark"): void {
  if (!canUseDom()) return;
  window.localStorage.setItem(THEME_KEY, theme);
  document.documentElement.classList.toggle("dark", theme === "dark");
}

export { THEME_KEY };
