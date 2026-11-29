import {
  createMeterSchema,
  createReadingSchema,
  estimateBill,
  type Appliance,
  type LoadSheddingSlot,
  type Meter,
  type MeterReading,
  type TariffConfig,
} from "@billsmart/shared";
import { deriveAlerts } from "@/lib/data/alerts";
import { forecastMeter } from "@/lib/data/forecast";
import {
  getMockState,
  hydrateMockStore,
  patchMockState,
  resetMockState,
} from "@/lib/data/mock-store";
import { ApiError, type DataApi } from "@/lib/data/types";
import { todayIso } from "@/lib/dates";

function newId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function wait<T>(value: T): Promise<T> {
  return Promise.resolve(value);
}

function previousReading(
  readings: MeterReading[],
  meterId: string,
  date: string,
): MeterReading | undefined {
  return readings
    .filter((r) => r.meterId === meterId && r.date < date)
    .sort((a, b) => b.date.localeCompare(a.date))[0];
}

function nextReading(
  readings: MeterReading[],
  meterId: string,
  date: string,
): MeterReading | undefined {
  return readings
    .filter((r) => r.meterId === meterId && r.date > date)
    .sort((a, b) => a.date.localeCompare(b.date))[0];
}

export const mockApi: DataApi = {
  async listMeters() {
    hydrateMockStore();
    return wait([...getMockState().meters]);
  },
  async getMeter(id) {
    return wait(getMockState().meters.find((m) => m.id === id) ?? null);
  },
  async createMeter(input) {
    const parsed = createMeterSchema.safeParse(input);
    if (!parsed.success) {
      throw new ApiError(parsed.error.issues[0]?.message ?? "Invalid meter.");
    }
    const meter: Meter = {
      id: newId("meter"),
      name: parsed.data.name,
      connectionType: parsed.data.connectionType,
      billingCycleDay: parsed.data.billingCycleDay,
      baselineUnits: parsed.data.baselineUnits,
      targetUnits: parsed.data.targetUnits,
      createdAt: todayIso(),
    };
    patchMockState({ meters: [...getMockState().meters, meter] });
    return meter;
  },
  async updateMeter(id, patch) {
    const meters = getMockState().meters.map((m) =>
      m.id === id ? { ...m, ...patch } : m,
    );
    if (!meters.some((m) => m.id === id)) throw new ApiError("Meter not found.");
    patchMockState({ meters });
    return meters.find((m) => m.id === id)!;
  },
  async deleteMeter(id) {
    const state = getMockState();
    patchMockState({
      meters: state.meters.filter((m) => m.id !== id),
      readings: state.readings.filter((r) => r.meterId !== id),
      appliances: state.appliances.filter((a) => a.meterId !== id),
      protectedHistory: state.protectedHistory.filter((p) => p.meterId !== id),
    });
  },

  async listReadings(meterId) {
    const rows = getMockState().readings;
    const filtered = meterId ? rows.filter((r) => r.meterId === meterId) : rows;
    return wait([...filtered].sort((a, b) => b.date.localeCompare(a.date)));
  },
  async addReading(input) {
    const parsed = createReadingSchema.safeParse(input);
    if (!parsed.success) {
      throw new ApiError(parsed.error.issues[0]?.message ?? "Invalid reading.");
    }
    const asOf = todayIso();
    if (parsed.data.date > asOf) {
      throw new ApiError("Readings cannot be dated in the future.");
    }
    const state = getMockState();
    const sameDay = state.readings.find(
      (r) => r.meterId === parsed.data.meterId && r.date === parsed.data.date,
    );
    const prev = previousReading(
      state.readings,
      parsed.data.meterId,
      parsed.data.date,
    );
    const next = nextReading(
      state.readings,
      parsed.data.meterId,
      parsed.data.date,
    );
    if (prev && parsed.data.cumulativeUnits < prev.cumulativeUnits) {
      throw new ApiError(
        `Reading cannot be lower than ${prev.cumulativeUnits} units on ${prev.date}.`,
      );
    }
    if (next && parsed.data.cumulativeUnits > next.cumulativeUnits) {
      throw new ApiError(
        `Reading cannot exceed ${next.cumulativeUnits} units already logged on ${next.date}.`,
      );
    }
    if (sameDay) {
      const readings = state.readings.map((r) =>
        r.id === sameDay.id
          ? { ...r, cumulativeUnits: parsed.data.cumulativeUnits }
          : r,
      );
      patchMockState({ readings });
      return readings.find((r) => r.id === sameDay.id)!;
    }
    const row: MeterReading = {
      id: newId("reading"),
      meterId: parsed.data.meterId,
      date: parsed.data.date,
      cumulativeUnits: parsed.data.cumulativeUnits,
    };
    patchMockState({ readings: [...state.readings, row] });
    return row;
  },
  async deleteReading(id) {
    patchMockState({
      readings: getMockState().readings.filter((r) => r.id !== id),
    });
  },

  async listAppliances(meterId) {
    const rows = getMockState().appliances;
    return wait(meterId ? rows.filter((a) => a.meterId === meterId) : [...rows]);
  },
  async createAppliance(input) {
    const appliance: Appliance = { ...input, id: newId("appliance") };
    patchMockState({
      appliances: [...getMockState().appliances, appliance],
    });
    return appliance;
  },
  async updateAppliance(id, patch) {
    const appliances = getMockState().appliances.map((a) =>
      a.id === id ? { ...a, ...patch } : a,
    );
    if (!appliances.some((a) => a.id === id)) {
      throw new ApiError("Appliance not found.");
    }
    patchMockState({ appliances });
    return appliances.find((a) => a.id === id)!;
  },
  async deleteAppliance(id) {
    patchMockState({
      appliances: getMockState().appliances.filter((a) => a.id !== id),
    });
  },

  async getForecast(meterId, asOf) {
    const meter = getMockState().meters.find((m) => m.id === meterId);
    if (!meter) throw new ApiError("Meter not found.");
    return forecastMeter(meter, getMockState().readings, asOf);
  },
  async getBillEstimate(meterId, units) {
    return estimateBill(units, getMockState().tariff, meterId);
  },
  async getTariff() {
    return { ...getMockState().tariff };
  },
  async updateTariff(tariff: TariffConfig) {
    patchMockState({ tariff });
    return tariff;
  },

  async listAlerts(asOf) {
    const state = getMockState();
    return deriveAlerts({
      meters: state.meters,
      readings: state.readings,
      appliances: state.appliances,
      asOf,
      alertRead: state.alertRead,
    });
  },
  async markAlertRead(id, read) {
    const alertRead = { ...getMockState().alertRead, [id]: read };
    patchMockState({ alertRead });
  },
  async markAllAlertsRead() {
    const asOf = todayIso();
    const alerts = await mockApi.listAlerts(asOf);
    const alertRead = { ...getMockState().alertRead };
    for (const alert of alerts) alertRead[alert.id] = true;
    patchMockState({ alertRead });
  },

  async listLoadShedding() {
    return [...getMockState().loadShedding];
  },
  async upsertLoadShedding(slot) {
    const row: LoadSheddingSlot = {
      id: slot.id ?? newId("ls"),
      label: slot.label,
      dayOfWeek: slot.dayOfWeek,
      startHour: slot.startHour,
      endHour: slot.endHour,
      notes: slot.notes,
    };
    const existing = getMockState().loadShedding;
    const idx = existing.findIndex((s) => s.id === row.id);
    const loadShedding =
      idx >= 0
        ? existing.map((s) => (s.id === row.id ? row : s))
        : [...existing, row];
    patchMockState({ loadShedding });
    return row;
  },
  async deleteLoadShedding(id) {
    patchMockState({
      loadShedding: getMockState().loadShedding.filter((s) => s.id !== id),
    });
  },

  async listProtectedHistory(meterId) {
    const rows = getMockState().protectedHistory;
    return meterId ? rows.filter((r) => r.meterId === meterId) : [...rows];
  },

  async loadDemoData() {
    resetMockState();
  },
  async resetDemoData() {
    resetMockState();
  },
};
