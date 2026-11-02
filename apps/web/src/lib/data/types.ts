import type {
  Alert,
  Appliance,
  BillBreakdown,
  ForecastResult,
  LoadSheddingSlot,
  Meter,
  MeterReading,
  ProtectedStatusRecord,
  TariffConfig,
} from "@billsmart/shared";

export interface DataApi {
  listMeters(): Promise<Meter[]>;
  getMeter(id: string): Promise<Meter | null>;
  createMeter(input: Omit<Meter, "id" | "createdAt">): Promise<Meter>;
  updateMeter(id: string, patch: Partial<Omit<Meter, "id">>): Promise<Meter>;
  deleteMeter(id: string): Promise<void>;

  listReadings(meterId?: string): Promise<MeterReading[]>;
  addReading(
    input: Omit<MeterReading, "id">,
  ): Promise<MeterReading>;
  deleteReading(id: string): Promise<void>;

  listAppliances(meterId?: string): Promise<Appliance[]>;
  createAppliance(input: Omit<Appliance, "id">): Promise<Appliance>;
  updateAppliance(
    id: string,
    patch: Partial<Omit<Appliance, "id">>,
  ): Promise<Appliance>;
  deleteAppliance(id: string): Promise<void>;

  getForecast(meterId: string, asOf: string): Promise<ForecastResult>;
  getBillEstimate(
    meterId: string | "combined",
    units: number,
  ): Promise<BillBreakdown>;
  getTariff(): Promise<TariffConfig>;
  updateTariff(tariff: TariffConfig): Promise<TariffConfig>;

  listAlerts(asOf: string): Promise<Alert[]>;
  markAlertRead(id: string, read: boolean): Promise<void>;
  markAllAlertsRead(): Promise<void>;

  listLoadShedding(): Promise<LoadSheddingSlot[]>;
  upsertLoadShedding(
    slot: Omit<LoadSheddingSlot, "id"> & { id?: string },
  ): Promise<LoadSheddingSlot>;
  deleteLoadShedding(id: string): Promise<void>;

  listProtectedHistory(meterId?: string): Promise<ProtectedStatusRecord[]>;

  loadDemoData(): Promise<void>;
  resetDemoData(): Promise<void>;
}

export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiError";
  }
}
