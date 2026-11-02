/** Small, locale-aware formatting helpers for the UI. */

const unitsFormatter = new Intl.NumberFormat("en-PK", {
  maximumFractionDigits: 1,
});

const wholeFormatter = new Intl.NumberFormat("en-PK", {
  maximumFractionDigits: 0,
});

const currencyFormatter = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  maximumFractionDigits: 0,
});

/** Format electricity units (kWh). e.g. 123.4 → "123.4". */
export function formatUnits(value: number): string {
  return unitsFormatter.format(value);
}

/** Format a whole number with thousands separators. */
export function formatWhole(value: number): string {
  return wholeFormatter.format(Math.round(value));
}

/** Format an amount in Pakistani Rupees. */
export function formatPkr(value: number): string {
  return currencyFormatter.format(value);
}

/** Format an ISO date (YYYY-MM-DD) as a short, readable label. */
export function formatDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
  });
}
