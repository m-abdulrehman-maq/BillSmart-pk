import type { BillBreakdown, TariffConfig } from "./types";
import { round } from "./calc";

export const PLACEHOLDER_TARIFF: TariffConfig = {
  id: "placeholder-nepra-disco",
  name: "Placeholder domestic slabs",
  currency: "PKR",
  slabs: [
    { minUnits: 1, maxUnits: 100, ratePkr: 10.54 },
    { minUnits: 101, maxUnits: 200, ratePkr: 13.01 },
    { minUnits: 201, maxUnits: 300, ratePkr: 15.7 },
    { minUnits: 301, maxUnits: 400, ratePkr: 20.5 },
    { minUnits: 401, maxUnits: 500, ratePkr: 24.0 },
    { minUnits: 501, maxUnits: 600, ratePkr: 28.0 },
    { minUnits: 601, maxUnits: 700, ratePkr: 32.0 },
    { minUnits: 701, maxUnits: null, ratePkr: 35.0 },
  ],
  fpaPkrPerUnit: 3.5,
  gstPercent: 18,
  fixedChargePkr: 170,
  disclaimer:
    "Placeholder values only — verify with the current NEPRA/DISCO tariff. Not an official bill.",
};

/** Incremental slab estimate (planning only). */
export function estimateBill(
  units: number,
  tariff: TariffConfig,
  meterId: string | "combined",
): BillBreakdown {
  const consumed = Math.max(0, units);
  const slabLines: BillBreakdown["slabLines"] = [];
  let remaining = consumed;

  for (const slab of tariff.slabs) {
    if (remaining <= 0) break;
    const width =
      slab.maxUnits === null
        ? remaining
        : Math.max(0, slab.maxUnits - slab.minUnits + 1);
    const inThis = Math.min(remaining, width);
    if (inThis <= 0) continue;
    const amount = round(inThis * slab.ratePkr, 2);
    const upper = slab.maxUnits === null ? "+" : String(slab.maxUnits);
    slabLines.push({
      label: `${slab.minUnits}–${upper} units`,
      units: round(inThis, 3),
      ratePkr: slab.ratePkr,
      amountPkr: amount,
    });
    remaining = round(remaining - inThis, 3);
  }

  const energyChargePkr = round(
    slabLines.reduce((sum, line) => sum + line.amountPkr, 0),
    2,
  );
  const fpaPkr = round(consumed * tariff.fpaPkrPerUnit, 2);
  const fixedChargePkr = round(tariff.fixedChargePkr, 2);
  const taxable = energyChargePkr + fpaPkr + fixedChargePkr;
  const gstPkr = round(taxable * (tariff.gstPercent / 100), 2);
  const totalPkr = round(taxable + gstPkr, 2);

  return {
    meterId,
    units: round(consumed, 3),
    slabLines,
    energyChargePkr,
    fpaPkr,
    fixedChargePkr,
    gstPkr,
    totalPkr,
    disclaimer: tariff.disclaimer,
  };
}
