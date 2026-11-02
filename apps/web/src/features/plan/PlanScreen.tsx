"use client";

import { useMemo, useState } from "react";
import {
  cycleWindow,
  planCycle,
  suggestedDailyUnits,
  totalUnits,
  dailyConsumptionFromReadings,
  daysBetween,
} from "@billsmart/shared";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { Badge } from "@/components/ui/Badge";
import { MeterSwitcher } from "@/features/meters/MeterSwitcher";
import { useHousehold } from "@/lib/data/use-household";
import { formatUnits } from "@/lib/format";

export function PlanScreen() {
  const { ready, error, meters, readings, appliances, asOf, mock } =
    useHousehold();
  const [meterId, setMeterId] = useState("");
  const meter = meters.find((m) => m.id === meterId) ?? meters[0];

  const plan = useMemo(() => {
    if (!meter) return null;
    const { start, nextReading } = cycleWindow(meter.billingCycleDay, asOf);
    const cycleReadings = readings.filter(
      (r) => r.meterId === meter.id && r.date >= start && r.date <= asOf,
    );
    const used = totalUnits(dailyConsumptionFromReadings(cycleReadings));
    const daysLeft = Math.max(0, daysBetween(asOf, nextReading));
    const budget = suggestedDailyUnits(meter.targetUnits, used, daysLeft);
    const list = appliances.filter((a) => a.meterId === meter.id);
    return {
      used,
      daysLeft,
      budget,
      result: planCycle({
        meterId: meter.id,
        suggestedDailyUnits: budget,
        appliances: list,
      }),
    };
  }, [meter, readings, appliances, asOf]);

  if (!ready) return <LoadingState label="Loading planner…" />;
  if (error) return <ErrorState message={error} />;
  if (!meter || !plan) {
    return (
      <EmptyState
        icon="plan"
        title="Add a meter first"
        description="The planner needs a meter, a target, and appliance hours."
      />
    );
  }

  const leftoverNegative = plan.result.leftoverUnitsPerDay < 0;

  return (
    <>
      <PageHeader
        title="Daily plan"
        badge={mock ? <DemoBadge /> : undefined}
        description="Essential usage is reserved first. Flexible appliances (for example AC) get the leftover daily budget."
      />

      <div className="mb-6 max-w-md">
        <MeterSwitcher meters={meters} value={meter.id} onChange={setMeterId} />
      </div>

      <Card>
        <CardHeader title="How the budget is calculated" />
        <CardBody className="space-y-2 text-sm">
          <p>
            Units used this cycle:{" "}
            <strong>{formatUnits(plan.used)}</strong> of{" "}
            {formatUnits(meter.targetUnits)}.
          </p>
          <p>
            Days left until reading day: <strong>{plan.daysLeft}</strong>.
          </p>
          <p>
            Daily budget = remaining units ÷ days left ={" "}
            <strong>{formatUnits(plan.budget)} units/day</strong>.
          </p>
          <p>
            Essential appliances need{" "}
            <strong>
              {formatUnits(plan.result.essentialUnitsPerDay)} units/day
            </strong>
            . Leftover for flexible loads:{" "}
            <strong>
              {formatUnits(Math.max(0, plan.result.leftoverUnitsPerDay))}{" "}
              units/day
            </strong>
            {leftoverNegative
              ? " (essentials already exceed the daily budget — flexible hours go to 0)."
              : "."}
          </p>
          <p>
            Flexible hours are scaled by{" "}
            <strong>{Math.round(plan.result.scale * 100)}%</strong> so they fit
            the leftover.
          </p>
        </CardBody>
      </Card>

      {plan.result.items.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon="appliance"
            title="No appliances on this meter"
            description="Add appliances, mark them essential or flexible, then return here."
          />
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-wide text-ink-muted">
                <th className="py-2 pr-3 font-medium">Appliance</th>
                <th className="py-2 pr-3 font-medium">Priority</th>
                <th className="py-2 pr-3 font-medium">Requested h</th>
                <th className="py-2 pr-3 font-medium">Recommended h</th>
                <th className="py-2 font-medium">Units/day</th>
              </tr>
            </thead>
            <tbody>
              {plan.result.items.map((item) => (
                <tr key={item.applianceId} className="border-b border-line/70">
                  <td className="py-2 pr-3 font-medium text-ink">{item.name}</td>
                  <td className="py-2 pr-3">
                    <Badge
                      tone={item.category === "essential" ? "brand" : "neutral"}
                    >
                      {item.category}
                    </Badge>
                  </td>
                  <td className="py-2 pr-3 tabular-nums">{item.requestedHours}</td>
                  <td className="py-2 pr-3 tabular-nums">
                    {item.recommendedHours}
                  </td>
                  <td className="py-2 tabular-nums">
                    {formatUnits(item.unitsPerDay)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
