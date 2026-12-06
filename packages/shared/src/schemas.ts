import { z } from "zod";

export const connectionTypeSchema = z.enum(["domestic", "commercial"]);
export const applianceCategorySchema = z.enum(["essential", "flexible"]);

export const meterSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  connectionType: connectionTypeSchema,
  billingCycleDay: z.number().int().min(1).max(28),
  baselineUnits: z.number().nonnegative(),
  targetUnits: z.number().positive(),
  createdAt: z.string(),
});

export const createMeterSchema = z.object({
  name: z.string().trim().min(1, "Meter name is required."),
  connectionType: connectionTypeSchema.default("domestic"),
  billingCycleDay: z.coerce.number().int().min(1).max(28),
  baselineUnits: z.coerce.number().nonnegative().default(200),
  targetUnits: z.coerce.number().positive().default(200),
});

export const meterReadingSchema = z.object({
  id: z.string().min(1),
  meterId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  cumulativeUnits: z.number().nonnegative(),
});

export const createReadingSchema = z.object({
  meterId: z.string().min(1, "Choose a meter."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date."),
  cumulativeUnits: z.coerce.number().nonnegative(),
});

export const applianceSchema = z.object({
  id: z.string().min(1),
  meterId: z.string().min(1),
  name: z.string().min(1),
  wattage: z.number().positive(),
  hoursPerDay: z.number().nonnegative(),
  quantity: z.number().int().positive(),
  category: applianceCategorySchema,
});

export const createApplianceSchema = z.object({
  meterId: z.string().min(1, "Choose a meter."),
  name: z.string().trim().min(1, "Name is required."),
  wattage: z.coerce.number().positive("Wattage must be greater than 0."),
  hoursPerDay: z.coerce.number().min(0).max(24),
  quantity: z.coerce.number().int().positive(),
  category: applianceCategorySchema,
});

export const tariffSlabSchema = z.object({
  minUnits: z.coerce.number().min(0),
  maxUnits: z.union([z.coerce.number().positive(), z.null()]),
  ratePkr: z.coerce.number().nonnegative(),
});

/** Forecast service response schemas (FastAPI /v1/…). */

export const forecastHealthSchema = z.object({
  status: z.string(),
  model_loaded: z.boolean(),
  model_info: z.record(z.string(), z.unknown()),
});

export const forecastApplianceInputSchema = z.object({
  name: z.string().min(1).max(60),
  watts: z.number().positive().max(20_000),
  hours_per_day: z.number().min(0).max(24),
  quantity: z.number().int().positive().max(50).default(1),
});

export const applianceEstimateResponseSchema = z.object({
  units_per_day: z.number(),
  units_per_30_days: z.number(),
  per_appliance: z.array(
    z.object({
      name: z.string(),
      units_per_day: z.number(),
    }),
  ),
});

export const dailyForecastResponseSchema = z.object({
  method: z.enum(["shared_random_forest", "recent_average_fallback"]),
  predictions: z.array(
    z.object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      units: z.number(),
    }),
  ),
});

export const monthProjectionResponseSchema = z.object({
  stage: z.enum(["A", "B", "C"]),
  days_in_month: z.number().int().positive(),
  days_recorded: z.number().int().nonnegative(),
  days_left: z.number().int().nonnegative(),
  units_so_far: z.number(),
  daily_rate_used: z.number(),
  projected_month_total: z.number(),
  target_units: z.number(),
  notice_at_units: z.number(),
  status: z.enum(["on_track", "notice", "over", "already_over"]),
  estimated_date_target_is_crossed: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
  daily_budget_to_stay_under_target: z.number().nullable(),
});
