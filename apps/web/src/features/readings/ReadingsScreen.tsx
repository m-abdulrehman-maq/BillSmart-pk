"use client";

import { useMemo, useState, type FormEvent } from "react";
import { dailyConsumptionFromReadings } from "@billsmart/shared";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { MeterSwitcher } from "@/features/meters/MeterSwitcher";
import { ConsumptionBars } from "@/features/overview/components/ConsumptionBars";
import { useHousehold } from "@/lib/data/use-household";
import { api } from "@/lib/data/api";
import { ApiError } from "@/lib/data/types";
import { todayIso } from "@/lib/dates";
import { formatDate, formatUnits } from "@/lib/format";

export function ReadingsScreen() {
  const { ready, error, meters, readings, mock } = useHousehold();
  const [meterId, setMeterId] = useState("");
  const selected = meters.find((m) => m.id === meterId)?.id ?? meters[0]?.id ?? "";
  const [date, setDate] = useState(todayIso());
  const [units, setUnits] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);

  const meterReadings = useMemo(
    () =>
      readings
        .filter((r) => r.meterId === selected)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [readings, selected],
  );
  const series = useMemo(
    () =>
      dailyConsumptionFromReadings(
        [...meterReadings].sort((a, b) => a.date.localeCompare(b.date)),
      ),
    [meterReadings],
  );

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!selected) {
      setFieldError("Add a meter first.");
      return;
    }
    if (!date) {
      setFieldError("Date is required.");
      return;
    }
    if (date > todayIso()) {
      setFieldError("Readings cannot be dated in the future.");
      return;
    }
    const value = Number(units);
    if (!Number.isFinite(value) || value < 0) {
      setFieldError("Enter a valid cumulative reading.");
      return;
    }
    try {
      setFieldError(null);
      await api.addReading({
        meterId: selected,
        date,
        cumulativeUnits: value,
      });
      setUnits("");
    } catch (err) {
      setFieldError(
        err instanceof ApiError ? err.message : "Could not save the reading.",
      );
    }
  }

  if (!ready) return <LoadingState label="Loading readings…" />;
  if (error) return <ErrorState message={error} />;
  if (meters.length === 0) {
    return (
      <EmptyState
        icon="reading"
        title="Add a meter first"
        description="Readings belong to a meter. Create one, then log the number on the dial."
      />
    );
  }

  return (
    <>
      <PageHeader
        title="Daily readings"
        badge={mock ? <DemoBadge /> : undefined}
        description="Log the cumulative figure on the meter. Consecutive readings become daily units."
      />

      <div className="mb-6 max-w-md">
        <MeterSwitcher
          meters={meters}
          value={selected}
          onChange={setMeterId}
          id="readings-meter"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader title="New reading" />
          <CardBody>
            <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
              <FormField
                id="reading-date"
                label="Date"
                type="date"
                value={date}
                max={todayIso()}
                onChange={(e) => setDate(e.target.value)}
                required
              />
              <FormField
                id="reading-units"
                label="Cumulative units on the dial"
                type="number"
                inputMode="decimal"
                min={0}
                step="0.1"
                value={units}
                onChange={(e) => setUnits(e.target.value)}
                required
              />
              {fieldError ? (
                <p role="alert" className="text-xs text-danger">
                  {fieldError}
                </p>
              ) : (
                <p className="text-xs text-ink-muted">
                  Must not be lower than the previous reading, and cannot be in
                  the future.
                </p>
              )}
              <Button type="submit">Save reading</Button>
            </form>
          </CardBody>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader
            title="Daily units"
            description="Bar chart of consumption between readings."
          />
          <CardBody>
            {series.length === 0 ? (
              <p className="text-sm text-ink-muted">
                Need at least two readings to chart daily units.
              </p>
            ) : (
              <ConsumptionBars series={series.slice(-14)} />
            )}
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader title="History" />
        <CardBody className="overflow-x-auto">
          {meterReadings.length === 0 ? (
            <EmptyState
              icon="reading"
              title="No readings on this meter"
              description="Enter the number shown on the dial."
            />
          ) : (
            <table className="w-full min-w-[28rem] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wide text-ink-muted">
                  <th className="py-2 pr-3 font-medium">Date</th>
                  <th className="py-2 pr-3 font-medium">Cumulative</th>
                  <th className="py-2 pr-3 font-medium">Day units</th>
                  <th className="py-2 font-medium"> </th>
                </tr>
              </thead>
              <tbody>
                {meterReadings.map((row, index) => {
                  const older = meterReadings[index + 1];
                  const day =
                    older !== undefined
                      ? row.cumulativeUnits - older.cumulativeUnits
                      : null;
                  return (
                    <tr key={row.id} className="border-b border-line/70">
                      <td className="py-2 pr-3">{formatDate(row.date)}</td>
                      <td className="py-2 pr-3 tabular-nums">
                        {formatUnits(row.cumulativeUnits)}
                      </td>
                      <td className="py-2 pr-3 tabular-nums">
                        {day === null ? "—" : formatUnits(day)}
                      </td>
                      <td className="py-2 text-right">
                        <Button
                          variant="ghost"
                          fullWidth={false}
                          className="px-2 py-1 text-xs"
                          onClick={() => void api.deleteReading(row.id)}
                        >
                          Remove
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </CardBody>
      </Card>
    </>
  );
}
