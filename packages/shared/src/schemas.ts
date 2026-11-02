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
