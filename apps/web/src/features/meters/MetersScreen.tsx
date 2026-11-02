"use client";

import { useState, type FormEvent } from "react";
import { compactErrors, requiredError } from "@/features/auth/validation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { SelectField } from "@/components/ui/SelectField";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { useHousehold } from "@/lib/data/use-household";
import { api } from "@/lib/data/api";
import { ApiError } from "@/lib/data/types";
import type { Meter } from "@billsmart/shared";

interface FormState {
  name: string;
  billingCycleDay: string;
  targetUnits: string;
  connectionType: "domestic" | "commercial";
}

const blank: FormState = {
  name: "",
  billingCycleDay: "6",
  targetUnits: "200",
  connectionType: "domestic",
};

export function MetersScreen() {
  const { ready, error, meters, mock } = useHousehold();
  const [form, setForm] = useState<FormState>(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  function startEdit(meter: Meter) {
    setEditing(meter.id);
    setForm({
      name: meter.name,
      billingCycleDay: String(meter.billingCycleDay),
      targetUnits: String(meter.targetUnits),
      connectionType: meter.connectionType,
    });
    setErrors({});
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next = compactErrors({
      name: requiredError(form.name, "Name"),
      billingCycleDay:
        Number(form.billingCycleDay) < 1 || Number(form.billingCycleDay) > 28
          ? "Reading day must be between 1 and 28."
          : undefined,
      targetUnits:
        Number(form.targetUnits) <= 0 ? "Target must be greater than 0." : undefined,
    });
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    try {
      setFormError(null);
      const payload = {
        name: form.name.trim(),
        billingCycleDay: Number(form.billingCycleDay),
        targetUnits: Number(form.targetUnits),
        connectionType: form.connectionType,
        baselineUnits: Number(form.targetUnits),
      };
      if (editing) {
        await api.updateMeter(editing, payload);
      } else {
        await api.createMeter(payload);
      }
      setForm(blank);
      setEditing(null);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not save meter.");
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this meter and its readings?")) return;
    await api.deleteMeter(id);
    if (editing === id) {
      setEditing(null);
      setForm(blank);
    }
  }

  if (!ready) return <LoadingState label="Loading meters…" />;
  if (error) return <ErrorState message={error} />;

  return (
    <>
      <PageHeader
        title="Meters"
        badge={mock ? <DemoBadge /> : undefined}
        description="Each meter has a name, a reading day of the month, and a unit target (default 200)."
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader
            title={editing ? "Edit meter" : "Add meter"}
            action={
              editing ? (
                <Button
                  variant="ghost"
                  fullWidth={false}
                  className="px-2 py-1 text-xs"
                  onClick={() => {
                    setEditing(null);
                    setForm(blank);
                  }}
                >
                  Cancel
                </Button>
              ) : null
            }
          />
          <CardBody>
            <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
              <FormField
                id="meter-name"
                label="Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                error={errors.name}
                required
              />
              <FormField
                id="meter-day"
                label="Reading day (1–28)"
                type="number"
                inputMode="numeric"
                min={1}
                max={28}
                value={form.billingCycleDay}
                onChange={(e) =>
                  setForm({ ...form, billingCycleDay: e.target.value })
                }
                error={errors.billingCycleDay}
                required
              />
              <FormField
                id="meter-target"
                label="Monthly unit target"
                type="number"
                inputMode="decimal"
                min={1}
                value={form.targetUnits}
                onChange={(e) => setForm({ ...form, targetUnits: e.target.value })}
                error={errors.targetUnits}
                required
              />
              <SelectField
                id="meter-type"
                label="Connection"
                value={form.connectionType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    connectionType: e.target.value as FormState["connectionType"],
                  })
                }
              >
                <option value="domestic">Domestic</option>
                <option value="commercial">Commercial</option>
              </SelectField>
              {formError ? (
                <p role="alert" className="text-xs text-danger">
                  {formError}
                </p>
              ) : null}
              <Button type="submit">{editing ? "Save meter" : "Add meter"}</Button>
            </form>
          </CardBody>
        </Card>

        <div className="lg:col-span-3">
          {meters.length === 0 ? (
            <EmptyState
              icon="meter"
              title="No meters yet"
              description="Add a meter to start logging readings and planning against a 200-unit target."
            />
          ) : (
            <ul className="flex flex-col gap-3">
              {meters.map((meter) => (
                <li key={meter.id}>
                  <Card>
                    <CardBody className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-semibold text-ink">{meter.name}</p>
                        <p className="text-sm text-ink-muted">
                          Reading day {meter.billingCycleDay} · target{" "}
                          {meter.targetUnits} units · {meter.connectionType}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          fullWidth={false}
                          className="px-3 py-2"
                          onClick={() => startEdit(meter)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          fullWidth={false}
                          className="px-3 py-2"
                          onClick={() => void remove(meter.id)}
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
