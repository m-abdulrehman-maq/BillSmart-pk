"use client";

import { useMemo, useState } from "react";
import {
  cycleWindow,
  dailyConsumptionFromReadings,
  estimateBill,
  totalUnits,
} from "@billsmart/shared";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { Badge } from "@/components/ui/Badge";
import { InfoPanel } from "@/components/ui/InfoPanel";
import { MeterSwitcher } from "@/features/meters/MeterSwitcher";
import { useHousehold } from "@/lib/data/use-household";
import { forecastMeter } from "@/lib/data/forecast";
import { formatPkr, formatUnits } from "@/lib/format";

export function EstimateScreen() {
  const {
    ready,
    error,
    meters,
    readings,
    tariff,
    protectedHistory,
    asOf,
    mock,
  } = useHousehold();
  const [meterId, setMeterId] = useState("");
  const [scope, setScope] = useState<"one" | "combined">("one");
  const meter = meters.find((m) => m.id === meterId) ?? meters[0];

  const unitsByMeter = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of meters) {
      const { start } = cycleWindow(item.billingCycleDay, asOf);
      const cycleReadings = readings.filter(
        (r) => r.meterId === item.id && r.date >= start && r.date <= asOf,
      );
      const used = totalUnits(dailyConsumptionFromReadings(cycleReadings));
      const forecast = forecastMeter(item, readings, asOf);
      map.set(item.id, forecast.projectedCycleUnits || used);
    }
    return map;
  }, [meters, readings, asOf]);

  if (!ready) return <LoadingState label="Loading bill estimate…" />;
  if (error) return <ErrorState message={error} />;
  if (!meter) {
    return (
      <EmptyState
        icon="bill"
        title="Add a meter first"
        description="Estimates are calculated from projected cycle units."
      />
    );
  }

  const combinedUnits = [...unitsByMeter.values()].reduce((a, b) => a + b, 0);
  const units = scope === "combined" ? combinedUnits : unitsByMeter.get(meter.id) ?? 0;
  const bill = estimateBill(
    units,
    tariff,
    scope === "combined" ? "combined" : meter.id,
  );
  const history = protectedHistory.filter(
    (row) => scope === "combined" || row.meterId === meter.id,
  );

  return (
    <>
      <PageHeader
        title="Bill estimate"
        badge={mock ? <DemoBadge /> : undefined}
        description="Planning estimate from placeholder slabs. Not an official DISCO bill."
      />

      <InfoPanel>
        {tariff.disclaimer} Edit rates in Settings. Figures below use the
        fallback cycle forecast (7-day moving average), not a trained model.
      </InfoPanel>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <MeterSwitcher meters={meters} value={meter.id} onChange={setMeterId} />
        <fieldset className="rounded-xl border border-line bg-cream-50 px-3.5 py-2.5">
          <legend className="text-[11px] font-medium text-ink-muted">
            Scope
          </legend>
          <label className="mr-4 text-sm">
            <input
              type="radio"
              name="scope"
              className="mr-1 accent-brand-600"
              checked={scope === "one"}
              onChange={() => setScope("one")}
            />
            This meter
          </label>
          <label className="text-sm">
            <input
              type="radio"
              name="scope"
              className="mr-1 accent-brand-600"
              checked={scope === "combined"}
              onChange={() => setScope("combined")}
            />
            Combined household
          </label>
        </fieldset>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Estimate"
            description={`${formatUnits(bill.units)} projected units`}
          />
          <CardBody>
            <table className="w-full text-sm">
              <tbody>
                {bill.slabLines.map((line) => (
                  <tr key={line.label} className="border-b border-line/70">
                    <td className="py-2 text-ink-muted">
                      {line.label} @ {line.ratePkr} PKR
                    </td>
                    <td className="py-2 text-right tabular-nums">
                      {formatPkr(line.amountPkr)}
                    </td>
                  </tr>
                ))}
                <tr className="border-b border-line/70">
                  <td className="py-2 text-ink-muted">
                    FPA ({tariff.fpaPkrPerUnit} PKR/unit)
                  </td>
                  <td className="py-2 text-right tabular-nums">
                    {formatPkr(bill.fpaPkr)}
                  </td>
                </tr>
                <tr className="border-b border-line/70">
                  <td className="py-2 text-ink-muted">Fixed charges</td>
                  <td className="py-2 text-right tabular-nums">
                    {formatPkr(bill.fixedChargePkr)}
                  </td>
                </tr>
                <tr className="border-b border-line/70">
                  <td className="py-2 text-ink-muted">
                    GST ({tariff.gstPercent}%)
                  </td>
                  <td className="py-2 text-right tabular-nums">
                    {formatPkr(bill.gstPkr)}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 font-semibold">Estimated total</td>
                  <td className="py-3 text-right text-lg font-semibold tabular-nums">
                    {formatPkr(bill.totalPkr)}
                  </td>
                </tr>
              </tbody>
            </table>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Protected status history"
            description="At-or-under 200 units in a billed period. Demo history — not an official eligibility record."
          />
          <CardBody>
            {history.length === 0 ? (
              <p className="text-sm text-ink-muted">No history rows yet.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {history.map((row) => (
                  <li
                    key={row.id}
                    className="flex items-center justify-between rounded-lg border border-line px-3 py-2 text-sm"
                  >
                    <span>
                      {row.periodLabel}
                      {scope === "combined"
                        ? ` · ${meters.find((m) => m.id === row.meterId)?.name ?? ""}`
                        : ""}
                    </span>
                    <span className="flex items-center gap-2">
                      {formatUnits(row.units)} units
                      <Badge tone={row.protected ? "brand" : "danger"}>
                        {row.protected ? "Protected band" : "Above 200"}
                      </Badge>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>
    </>
  );
}
