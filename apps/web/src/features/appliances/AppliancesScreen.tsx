"use client";

import { useState, type FormEvent } from "react";
import type { Appliance, ApplianceCategory } from "@billsmart/shared";
import { applianceDailyUnits } from "@billsmart/shared";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { SelectField } from "@/components/ui/SelectField";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { Badge } from "@/components/ui/Badge";
import { MeterSwitcher } from "@/features/meters/MeterSwitcher";
import { compactErrors, requiredError } from "@/features/auth/validation";
import { useHousehold } from "@/lib/data/use-household";
import { api } from "@/lib/data/api";
import { formatUnits } from "@/lib/format";

const DEFAULTS: Array<{ name: string; wattage: number }> = [
  { name: "Air conditioner", wattage: 1500 },
  { name: "Refrigerator", wattage: 150 },
  { name: "Ceiling fan", wattage: 75 },
  { name: "LED bulb", wattage: 12 },
  { name: "Water pump", wattage: 750 },
  { name: "Washing machine", wattage: 500 },
  { name: "Iron", wattage: 1000 },
  { name: "Television", wattage: 80 },
];

export function AppliancesScreen() {
  const { ready, error, meters, appliances, mock } = useHousehold();
  const [meterId, setMeterId] = useState("");
  const selected = meters.find((m) => m.id === meterId)?.id ?? meters[0]?.id ?? "";
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [wattage, setWattage] = useState("1500");
  const [hours, setHours] = useState("4");
  const [quantity, setQuantity] = useState("1");
  const [category, setCategory] = useState<ApplianceCategory>("flexible");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const list = appliances.filter((a) => a.meterId === selected);

  function applyDefault(label: string) {
    const found = DEFAULTS.find((d) => d.name === label);
    if (!found) return;
    setName(found.name);
    setWattage(String(found.wattage));
  }

  function startEdit(item: Appliance) {
    setEditing(item.id);
    setName(item.name);
    setWattage(String(item.wattage));
    setHours(String(item.hoursPerDay));
    setQuantity(String(item.quantity));
    setCategory(item.category);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next = compactErrors({
      name: requiredError(name, "Name"),
      wattage: Number(wattage) <= 0 ? "Wattage must be greater than 0." : undefined,
      hours:
        Number(hours) < 0 || Number(hours) > 24
          ? "Hours must be between 0 and 24."
          : undefined,
      quantity: Number(quantity) < 1 ? "Quantity must be at least 1." : undefined,
    });
    setErrors(next);
    if (Object.keys(next).length > 0 || !selected) return;
    const payload = {
      meterId: selected,
      name: name.trim(),
      wattage: Number(wattage),
      hoursPerDay: Number(hours),
      quantity: Number(quantity),
      category,
    };
    if (editing) await api.updateAppliance(editing, payload);
    else await api.createAppliance(payload);
    setEditing(null);
    setName("");
  }

  if (!ready) return <LoadingState label="Loading appliances…" />;
  if (error) return <ErrorState message={error} />;
  if (meters.length === 0) {
    return (
      <EmptyState
        icon="appliance"
        title="Add a meter first"
        description="Appliances are tracked per meter."
      />
    );
  }

  return (
    <>
      <PageHeader
        title="Appliances"
        badge={mock ? <DemoBadge /> : undefined}
        description="Wattage figures are your estimates (editable defaults). BillSmart does not auto-detect power."
      />

      <div className="mb-6 max-w-md">
        <MeterSwitcher
          meters={meters}
          value={selected}
          onChange={setMeterId}
          id="appliances-meter"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader title={editing ? "Edit appliance" : "Add appliance"} />
          <CardBody>
            <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
              <SelectField
                id="watt-default"
                label="Wattage default (editable)"
                value={DEFAULTS.some((d) => d.name === name) ? name : ""}
                onChange={(e) => applyDefault(e.target.value)}
              >
                <option value="">Custom / pick a default</option>
                {DEFAULTS.map((item) => (
                  <option key={item.name} value={item.name}>
                    {item.name} ({item.wattage} W)
                  </option>
                ))}
              </SelectField>
              <FormField
                id="ap-name"
                label="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={errors.name}
                required
              />
              <FormField
                id="ap-w"
                label="Wattage (W)"
                type="number"
                inputMode="decimal"
                min={1}
                value={wattage}
                onChange={(e) => setWattage(e.target.value)}
                error={errors.wattage}
                required
              />
              <FormField
                id="ap-h"
                label="Hours per day"
                type="number"
                inputMode="decimal"
                min={0}
                max={24}
                step="0.1"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                error={errors.hours}
                required
              />
              <FormField
                id="ap-q"
                label="Quantity"
                type="number"
                inputMode="numeric"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                error={errors.quantity}
                required
              />
              <SelectField
                id="ap-cat"
                label="Priority"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as ApplianceCategory)
                }
              >
                <option value="essential">Essential</option>
                <option value="flexible">Flexible</option>
              </SelectField>
              <Button type="submit">{editing ? "Save" : "Add appliance"}</Button>
            </form>
          </CardBody>
        </Card>

        <div className="lg:col-span-3">
          {list.length === 0 ? (
            <EmptyState
              icon="appliance"
              title="No appliances on this meter"
              description="Add essentials first (fridge, lights), then flexible loads such as AC."
            />
          ) : (
            <ul className="flex flex-col gap-3">
              {list.map((item) => (
                <li key={item.id}>
                  <Card>
                    <CardBody className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-semibold text-ink">{item.name}</p>
                        <p className="text-sm text-ink-muted">
                          {item.quantity}× {item.wattage} W · {item.hoursPerDay} h/day
                          · ≈ {formatUnits(applianceDailyUnits(item))} units/day
                        </p>
                        <Badge
                          tone={item.category === "essential" ? "brand" : "neutral"}
                          className="mt-2"
                        >
                          {item.category}
                        </Badge>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          fullWidth={false}
                          className="px-3 py-2"
                          onClick={() => startEdit(item)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          fullWidth={false}
                          className="px-3 py-2"
                          onClick={() => void api.deleteAppliance(item.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </CardBody>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
