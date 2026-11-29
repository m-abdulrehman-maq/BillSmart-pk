"use client";

import { useMemo, useState } from "react";
import { dailyConsumptionFromReadings } from "@billsmart/shared";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { MeterSwitcher } from "@/features/meters/MeterSwitcher";
import { ConsumptionBars } from "@/features/overview/components/ConsumptionBars";
import { useHousehold } from "@/lib/data/use-household";
import { formatDate, formatUnits } from "@/lib/format";

export function HistoryScreen() {
  const { ready, error, meters, readings, mock } = useHousehold();
  const [meterId, setMeterId] = useState("");
  const meter = meters.find((m) => m.id === meterId) ?? meters[0];
  const series = useMemo(() => {
    if (!meter) return [];
    const rows = readings
      .filter((r) => r.meterId === meter.id)
      .sort((a, b) => a.date.localeCompare(b.date));
    return dailyConsumptionFromReadings(rows);
  }, [meter, readings]);

  if (!ready) return <LoadingState label="Loading history…" />;
  if (error) return <ErrorState message={error} />;
  if (!meter) {
    return (
      <EmptyState
        icon="history"
        title="No history yet"
        description="Add a meter and readings to compare days."
      />
    );
  }

  return (
    <>
      <PageHeader
        title="History"
        badge={mock ? <DemoBadge /> : undefined}
        description="All logged days for the selected meter (Main house uses 45 PRECON sample days)."
      />
      <div className="mb-6 max-w-md">
        <MeterSwitcher meters={meters} value={meter.id} onChange={setMeterId} />
      </div>
      <Card>
        <CardHeader title="Daily units (recent)" />
        <CardBody>
          {series.length === 0 ? (
            <p className="text-sm text-ink-muted">Not enough readings.</p>
          ) : (
            <ConsumptionBars series={series.slice(-16)} />
          )}
        </CardBody>
      </Card>
      <Card className="mt-6">
        <CardHeader title="Full series" />
        <CardBody className="overflow-x-auto">
          <table className="w-full min-w-[20rem] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase text-ink-muted">
                <th className="py-2 font-medium">Date</th>
                <th className="py-2 font-medium">Units</th>
              </tr>
            </thead>
            <tbody>
              {[...series].reverse().map((row) => (
                <tr key={row.date} className="border-b border-line/70">
                  <td className="py-2">{formatDate(row.date)}</td>
                  <td className="py-2 tabular-nums">{formatUnits(row.units)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardBody>
      </Card>
    </>
  );
}
