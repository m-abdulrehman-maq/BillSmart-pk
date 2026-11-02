"use client";

import type { Meter } from "@billsmart/shared";
import { SelectField } from "@/components/ui/SelectField";

export function MeterSwitcher({
  meters,
  value,
  onChange,
  id = "meter-switcher",
}: {
  meters: Meter[];
  value: string;
  onChange: (id: string) => void;
  id?: string;
}) {
  return (
    <SelectField
      id={id}
      label="Meter"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      icon="meter"
    >
      {meters.map((meter) => (
        <option key={meter.id} value={meter.id}>
          {meter.name} · target {meter.targetUnits} units
        </option>
      ))}
    </SelectField>
  );
}
