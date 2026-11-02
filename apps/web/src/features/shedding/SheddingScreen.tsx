"use client";

import { useState, type FormEvent } from "react";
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

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function hourLabel(hour: number): string {
  const padded = String(hour).padStart(2, "0");
  return `${padded}:00`;
}

export function SheddingScreen() {
  const { ready, error, loadShedding, mock } = useHousehold();
  const [label, setLabel] = useState("");
  const [dayOfWeek, setDayOfWeek] = useState("1");
  const [startHour, setStartHour] = useState("9");
  const [endHour, setEndHour] = useState("11");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!label.trim()) {
      setFormError("Give this slot a name.");
      return;
    }
    if (Number(endHour) <= Number(startHour)) {
      setFormError("End hour must be after start hour.");
      return;
    }
    setFormError(null);
    await api.upsertLoadShedding({
      label: label.trim(),
      dayOfWeek: Number(dayOfWeek),
      startHour: Number(startHour),
      endHour: Number(endHour),
      notes,
    });
    setLabel("");
    setNotes("");
  }

  if (!ready) return <LoadingState label="Loading schedule…" />;
  if (error) return <ErrorState message={error} />;

  return (
    <>
      <PageHeader
        title="Load-shedding"
        badge={mock ? <DemoBadge /> : undefined}
        description="Manual schedule only — not connected to a DISCO outage feed."
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader title="Add a slot" />
          <CardBody>
            <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
              <FormField
                id="ls-label"
                label="Label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                required
              />
              <SelectField
                id="ls-day"
                label="Day"
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(e.target.value)}
              >
                {DAYS.map((name, index) => (
                  <option key={name} value={String(index)}>
                    {name}
                  </option>
                ))}
              </SelectField>
              <FormField
                id="ls-start"
                label="Start hour (0–23)"
                type="number"
                min={0}
                max={23}
                value={startHour}
                onChange={(e) => setStartHour(e.target.value)}
                required
              />
              <FormField
                id="ls-end"
                label="End hour (1–24)"
                type="number"
                min={1}
                max={24}
                value={endHour}
                onChange={(e) => setEndHour(e.target.value)}
                required
              />
              <FormField
                id="ls-notes"
                label="Notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              {formError ? (
                <p role="alert" className="text-xs text-danger">
                  {formError}
                </p>
              ) : null}
              <Button type="submit">Save slot</Button>
            </form>
          </CardBody>
        </Card>

        <div className="lg:col-span-3">
          {loadShedding.length === 0 ? (
            <EmptyState
              icon="calendar"
              title="No slots yet"
              description="Enter the hours your feeder usually goes off so you can plan around them."
            />
          ) : (
            <ul className="flex flex-col gap-3">
              {loadShedding.map((slot) => (
                <li key={slot.id}>
                  <Card>
                    <CardBody className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-ink">{slot.label}</p>
                        <p className="text-sm text-ink-muted">
                          {DAYS[slot.dayOfWeek]} · {hourLabel(slot.startHour)}–
                          {hourLabel(slot.endHour)}
                        </p>
                        {slot.notes ? (
                          <p className="mt-1 text-xs text-ink-muted">
                            {slot.notes}
                          </p>
                        ) : null}
                      </div>
                      <Button
                        variant="danger"
                        fullWidth={false}
                        className="px-3 py-2"
                        onClick={() => void api.deleteLoadShedding(slot.id)}
                      >
                        Delete
                      </Button>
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
