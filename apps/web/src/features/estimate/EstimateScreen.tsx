"use client";

import { useEffect, useState } from "react";
import { estimateBill } from "@billsmart/shared";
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
import { getLiveApplianceEstimate } from "@/lib/data/forecast-live";
import { formatPkr, formatUnits } from "@/lib/format";

type EstimateBundle = {
  unitsByMeter: Map<string, number>;
  sourceLabel: string | null;
  sourceKind: "api" | "local" | null;
  forMeterId: string;
};

export function EstimateScreen() {
  const {
    ready,
    error,
    meters,
    appliances,
    tariff,
    protectedHistory,
    mock,
  } = useHousehold();
  const [meterId, setMeterId] = useState("");
  const [scope, setScope] = useState<"one" | "combined">("one");
  const meter = meters.find((m) => m.id === meterId) ?? meters[0];

  const [bundle, setBundle] = useState<EstimateBundle | null>(null);

  useEffect(() => {
    if (!meter) return;
    const activeMeterId = meter.id;
    let cancelled = false;
    void (async () => {
      const next = new Map<string, number>();
      let label: string | null = null;
      let kind: "api" | "local" | null = null;
      for (const item of meters) {
        const list = appliances.filter((a) => a.meterId === item.id);
        const live = await getLiveApplianceEstimate(list);
        next.set(item.id, live.data.units_per_30_days);
        if (item.id === activeMeterId) {
          label = live.label;
          kind = live.source;
        }
      }
      if (cancelled) return;
      setBundle({
        unitsByMeter: next,
        sourceLabel: label,
        sourceKind: kind,
        forMeterId: activeMeterId,
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [meters, appliances, meter]);

  if (!ready) return <LoadingState label="Loading bill estimate…" />;
  if (error) return <ErrorState message={error} />;
  if (!meter) {
    return (
      <EmptyState
        icon="bill"
        title="Add a meter first"
        description="Estimates are calculated from appliance usage and tariff slabs."
      />
    );
  }

  const estimateReady = bundle !== null && bundle.forMeterId === meter.id;
  const unitsByMeter = bundle?.unitsByMeter ?? new Map<string, number>();
  const combinedUnits = [...unitsByMeter.values()].reduce((a, b) => a + b, 0);
  const units =
    scope === "combined" ? combinedUnits : unitsByMeter.get(meter.id) ?? 0;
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
        badge={
          <span className="flex flex-wrap items-center gap-2">
            {mock ? <DemoBadge /> : null}
            {estimateReady && bundle?.sourceLabel ? (
              <Badge tone={bundle.sourceKind === "local" ? "warn" : "brand"}>
                {bundle.sourceLabel}
              </Badge>
            ) : null}
          </span>
        }
        description="Planning estimate from placeholder slabs. Not an official DISCO bill."
      />

      <InfoPanel>
        {tariff.disclaimer} Edit rates in Settings. Units come from the
        appliance estimate endpoint when available; rupees still use the shared
        tariff helpers.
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

      {!estimateReady ? (
        <div className="mt-6">
          <LoadingState label="Estimating appliance units…" />
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader
              title="Estimate"
              description={`${formatUnits(bill.units)} units / 30 days from appliances`}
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
      )}
    </>
  );
}
