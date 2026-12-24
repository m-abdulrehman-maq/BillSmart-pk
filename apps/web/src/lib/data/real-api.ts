import {
  createMeterSchema,
  createReadingSchema,
  estimateBill,
  type LoadSheddingSlot,
  type MeterReading,
  type TariffConfig,
} from "@billsmart/shared";
import { deriveAlerts } from "@/lib/data/alerts";
import { ensureHouseholdAndMeter } from "@/lib/data/ensure-household";
import { forecastMeter } from "@/lib/data/forecast";
import {
  mapAppliance,
  mapMeter,
  mapReading,
  type DbAppliance,
  type DbMeter,
  type DbReading,
} from "@/lib/data/mappers";
import {
  getRealState,
  loadRealAlertRead,
  patchRealState,
  replaceRealHouseholdData,
} from "@/lib/data/real-store";
import { ApiError, type DataApi } from "@/lib/data/types";
import { todayIso } from "@/lib/dates";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

function client() {
  return createSupabaseBrowserClient();
}

function throwFrom(error: { message: string } | null, fallback: string): never {
  throw new ApiError(error?.message ?? fallback);
}

async function requireHouseholdId(): Promise<string> {
  const household = await ensureHouseholdAndMeter();
  return household.id;
}

async function meterHouseholdId(meterId: string): Promise<string> {
  const supabase = client();
  const { data, error } = await supabase
    .from("meters")
    .select("household_id")
    .eq("id", meterId)
    .maybeSingle();
  if (error) throwFrom(error, "Could not look up meter.");
  if (!data) throw new ApiError("Meter not found.");
  return data.household_id as string;
}

async function refreshHouseholdCache(): Promise<void> {
  const supabase = client();
  await ensureHouseholdAndMeter();

  const { data: meterRows, error: meterError } = await supabase
    .from("meters")
    .select("*")
    .order("created_at", { ascending: true });
  if (meterError) throwFrom(meterError, "Could not load meters.");

  const meters = ((meterRows ?? []) as DbMeter[]).map(mapMeter);
  const meterIds = meters.map((m) => m.id);

  let readings: MeterReading[] = [];
  if (meterIds.length > 0) {
    const { data: readingRows, error: readingError } = await supabase
      .from("readings")
      .select("*")
      .in("meter_id", meterIds)
      .order("date", { ascending: false });
    if (readingError) throwFrom(readingError, "Could not load readings.");
    readings = ((readingRows ?? []) as DbReading[]).map(mapReading);
  }

  const { data: applianceRows, error: applianceError } = await supabase
    .from("appliances")
    .select("*")
    .order("name", { ascending: true });
  if (applianceError) throwFrom(applianceError, "Could not load appliances.");

  const appliances = ((applianceRows ?? []) as DbAppliance[])
    .filter((row) => row.meter_id)
    .map(mapAppliance);

  replaceRealHouseholdData({ meters, readings, appliances });
}

export async function hydrateRealApi(): Promise<void> {
  await refreshHouseholdCache();
  patchRealState({ alertRead: loadRealAlertRead() });
}

export const realApi: DataApi = {
  async listMeters() {
    await refreshHouseholdCache();
    return [...getRealState().meters];
  },

  async getMeter(id) {
    const supabase = client();
    const { data, error } = await supabase
      .from("meters")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throwFrom(error, "Could not load meter.");
    return data ? mapMeter(data as DbMeter) : null;
  },

  async createMeter(input) {
    const parsed = createMeterSchema.safeParse(input);
    if (!parsed.success) {
      throw new ApiError(parsed.error.issues[0]?.message ?? "Invalid meter.");
    }
    const householdId = await requireHouseholdId();
    const supabase = client();
    const { data, error } = await supabase
      .from("meters")
      .insert({
        household_id: householdId,
        name: parsed.data.name,
        connection_type: parsed.data.connectionType,
        billing_cycle_day: parsed.data.billingCycleDay,
        baseline_units: parsed.data.baselineUnits,
        target_units: parsed.data.targetUnits,
      })
      .select("*")
      .single();
    if (error || !data) throwFrom(error, "Could not create meter.");
    const meter = mapMeter(data as DbMeter);
    await refreshHouseholdCache();
    return meter;
  },

  async updateMeter(id, patch) {
    const supabase = client();
    const body: Record<string, unknown> = {};
    if (patch.name !== undefined) body.name = patch.name;
    if (patch.connectionType !== undefined) {
      body.connection_type = patch.connectionType;
    }
    if (patch.billingCycleDay !== undefined) {
      body.billing_cycle_day = patch.billingCycleDay;
    }
    if (patch.baselineUnits !== undefined) {
      body.baseline_units = patch.baselineUnits;
    }
    if (patch.targetUnits !== undefined) body.target_units = patch.targetUnits;

    const { data, error } = await supabase
      .from("meters")
      .update(body)
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) throwFrom(error, "Could not update meter.");
    const meter = mapMeter(data as DbMeter);
    await refreshHouseholdCache();
    return meter;
  },

  async deleteMeter(id) {
    const supabase = client();
    const { error } = await supabase.from("meters").delete().eq("id", id);
    if (error) throwFrom(error, "Could not delete meter.");
    await refreshHouseholdCache();
  },

  async listReadings(meterId) {
    const supabase = client();
    let query = supabase.from("readings").select("*").order("date", {
      ascending: false,
    });
    if (meterId) query = query.eq("meter_id", meterId);
    const { data, error } = await query;
    if (error) throwFrom(error, "Could not load readings.");
    const readings = ((data ?? []) as DbReading[]).map(mapReading);
    if (meterId) {
      const others = getRealState().readings.filter((r) => r.meterId !== meterId);
      patchRealState({ readings: [...readings, ...others] });
    } else {
      patchRealState({ readings });
    }
    return readings;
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
    const supabase = client();
    const { data, error } = await supabase
      .from("readings")
      .upsert(
        {
          meter_id: parsed.data.meterId,
          date: parsed.data.date,
          cumulative_units: parsed.data.cumulativeUnits,
        },
        { onConflict: "meter_id,date" },
      )
      .select("*")
      .single();
    if (error || !data) throwFrom(error, "Could not save reading.");
    const reading = mapReading(data as DbReading);
    await refreshHouseholdCache();
    return reading;
  },

  async deleteReading(id) {
    const supabase = client();
    const { error } = await supabase.from("readings").delete().eq("id", id);
    if (error) throwFrom(error, "Could not delete reading.");
    await refreshHouseholdCache();
  },

  async listAppliances(meterId) {
    const supabase = client();
    let query = supabase.from("appliances").select("*").order("name");
    if (meterId) query = query.eq("meter_id", meterId);
    const { data, error } = await query;
    if (error) throwFrom(error, "Could not load appliances.");
    const appliances = ((data ?? []) as DbAppliance[])
      .filter((row) => row.meter_id)
      .map(mapAppliance);
    if (meterId) {
      const others = getRealState().appliances.filter(
        (a) => a.meterId !== meterId,
      );
      patchRealState({ appliances: [...appliances, ...others] });
    } else {
      patchRealState({ appliances });
    }
    return appliances;
  },

  async createAppliance(input) {
    const householdId = await meterHouseholdId(input.meterId);
    const supabase = client();
    const { data, error } = await supabase
      .from("appliances")
      .insert({
        household_id: householdId,
        meter_id: input.meterId,
        name: input.name,
        category: input.category,
        watts: input.wattage,
        hours_per_day: input.hoursPerDay,
        quantity: input.quantity,
      })
      .select("*")
      .single();
    if (error || !data) throwFrom(error, "Could not create appliance.");
    const appliance = mapAppliance(data as DbAppliance);
    await refreshHouseholdCache();
    return appliance;
  },

  async updateAppliance(id, patch) {
    const body: Record<string, unknown> = {};
    if (patch.meterId !== undefined) {
      body.meter_id = patch.meterId;
      body.household_id = await meterHouseholdId(patch.meterId);
    }
    if (patch.name !== undefined) body.name = patch.name;
    if (patch.category !== undefined) body.category = patch.category;
    if (patch.wattage !== undefined) body.watts = patch.wattage;
    if (patch.hoursPerDay !== undefined) body.hours_per_day = patch.hoursPerDay;
    if (patch.quantity !== undefined) body.quantity = patch.quantity;

    const supabase = client();
    const { data, error } = await supabase
      .from("appliances")
      .update(body)
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) throwFrom(error, "Could not update appliance.");
    const appliance = mapAppliance(data as DbAppliance);
    await refreshHouseholdCache();
    return appliance;
  },

  async deleteAppliance(id) {
    const supabase = client();
    const { error } = await supabase.from("appliances").delete().eq("id", id);
    if (error) throwFrom(error, "Could not delete appliance.");
    await refreshHouseholdCache();
  },

  async getForecast(meterId, asOf) {
    const meter = await realApi.getMeter(meterId);
    if (!meter) throw new ApiError("Meter not found.");
    const readings = await realApi.listReadings(meterId);
    return forecastMeter(meter, readings, asOf);
  },

  async getBillEstimate(meterId, units) {
    return estimateBill(units, getRealState().tariff, meterId);
  },

  async getTariff() {
    return { ...getRealState().tariff };
  },

  async updateTariff(tariff: TariffConfig) {
    patchRealState({ tariff });
    return tariff;
  },

  async listAlerts(asOf) {
    const state = getRealState();
    return deriveAlerts({
      meters: state.meters,
      readings: state.readings,
      appliances: state.appliances,
      asOf,
      alertRead: state.alertRead,
    });
  },

  async markAlertRead(id, read) {
    const alertRead = { ...getRealState().alertRead, [id]: read };
    patchRealState({ alertRead });
  },

  async markAllAlertsRead() {
    const asOf = todayIso();
    const alerts = await realApi.listAlerts(asOf);
    const alertRead = { ...getRealState().alertRead };
    for (const alert of alerts) alertRead[alert.id] = true;
    patchRealState({ alertRead });
  },

  async listLoadShedding() {
    return [...getRealState().loadShedding];
  },

  async upsertLoadShedding(slot) {
    const row: LoadSheddingSlot = {
      id: slot.id ?? crypto.randomUUID(),
      label: slot.label,
      dayOfWeek: slot.dayOfWeek,
      startHour: slot.startHour,
      endHour: slot.endHour,
      notes: slot.notes,
    };
    const existing = getRealState().loadShedding;
    const idx = existing.findIndex((s) => s.id === row.id);
    const loadShedding =
      idx >= 0
        ? existing.map((s) => (s.id === row.id ? row : s))
        : [...existing, row];
    patchRealState({ loadShedding });
    return row;
  },

  async deleteLoadShedding(id) {
    patchRealState({
      loadShedding: getRealState().loadShedding.filter((s) => s.id !== id),
    });
  },

  async listProtectedHistory(meterId) {
    const rows = getRealState().protectedHistory;
    return meterId ? rows.filter((r) => r.meterId === meterId) : [...rows];
  },

  async loadDemoData() {
    throw new ApiError("Demo seed is mock-only. Use supabase/seed.sql in REAL mode.");
  },

  async resetDemoData() {
    throw new ApiError("Demo reset is mock-only.");
  },
};
