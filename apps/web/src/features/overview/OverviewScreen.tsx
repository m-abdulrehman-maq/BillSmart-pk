"use client";

import { useMemo, useState } from "react";
import {
  cycleWindow,
  riskStatus,
  type Meter,
} from "@billsmart/shared";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/StatCard";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { PageHeader } from "@/components/ui/PageHeader";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { ButtonLink } from "@/components/ui/Button";
import { formatDate, formatUnits } from "@/lib/format";
import { useHousehold } from "@/lib/data/use-household";
import { forecastMeter } from "@/lib/data/forecast";
import { buildOverviewModel } from "@/features/overview/overview-model";
import { ConsumptionBars } from "@/features/overview/components/ConsumptionBars";
import { ApplianceBreakdown } from "@/features/overview/components/ApplianceBreakdown";
import { MeterSwitcher } from "@/features/meters/MeterSwitcher";
import { RiskBadge } from "@/features/overview/RiskBadge";
import { ForecastCompare } from "@/features/overview/components/ForecastCompare";

const SELECTED_KEY = "billsmart.selectedMeter";

export function OverviewScreen() {
  const { ready, error, meters, readings, appliances, asOf, mock } =
    useHousehold();
  const [meterId, setMeterId] = useState("");

  function chooseMeter(id: string) {
    setMeterId(id);
    window.localStorage.setItem(SELECTED_KEY, id);
  }

  const meter: Meter | undefined =
    meters.find((m) => m.id === meterId) ?? meters[0];

  const model = useMemo(() => {
    if (!meter) return null;
    const { start } = cycleWindow(meter.billingCycleDay, asOf);
    const cycleReadings = readings.filter(
      (r) => r.meterId === meter.id && r.date >= start && r.date <= asOf,
    );
    return buildOverviewModel({
      meter,
      readings: cycleReadings,
      appliances: appliances.filter((a) => a.meterId === meter.id),
      asOf,
    });
  }, [meter, readings, appliances, asOf]);

  const forecast = useMemo(() => {
    if (!meter) return null;
    return forecastMeter(meter, readings, asOf);
  }, [meter, readings, asOf]);

  if (!ready) return <LoadingState label="Loading dashboard…" />;
  if (error) return <ErrorState message={error} />;
  if (!meter || !model) {
    return (
      <EmptyState
        icon="meter"
        title="No meters yet"
        description="Add a meter to see usage, remaining units and a cycle forecast."
        action={
          <ButtonLink href="/meters" fullWidth={false}>
            Add a meter
          </ButtonLink>
        }
      />
    );
  }

  const overTarget = model.remainingToTarget < 0;
  const risk = riskStatus(
    model.unitsUsed,
    model.meter.targetUnits,
    forecast?.projectedCycleUnits ?? model.projectedCycleUnits,
  );

  return (
    <>
      <PageHeader
        title="Overview"
        badge={
          <span className="flex flex-wrap items-center gap-2">
            {mock ? <DemoBadge /> : null}
            <RiskBadge status={risk} />
          </span>
        }
        description={`Cycle for "${model.meter.name}". Target ${formatUnits(model.meter.targetUnits)} units.`}
      />

      <div className="mb-6 max-w-md">
        <MeterSwitcher meters={meters} value={meter.id} onChange={chooseMeter} />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Used this cycle"
          value={formatUnits(model.unitsUsed)}
          unit="units"
          icon="bolt"
          hint={`Over ${model.daysElapsed} days so far`}
        />
        <StatCard
          label="Remaining to target"
          value={formatUnits(Math.abs(model.remainingToTarget))}
          unit="units"
          icon="target"
          tone={overTarget ? "danger" : "good"}
          hint={
            overTarget
              ? "Target already exceeded"
              : `Target ${formatUnits(model.meter.targetUnits)} units`
          }
        />
        <StatCard
          label="Days left"
          value={String(model.daysRemaining)}
          icon="calendar"
          hint={`Next reading ${formatDate(model.nextReadingDate)}`}
        />
        <StatCard
          label="Daily budget"
          value={formatUnits(model.suggestedDailyUnits)}
          unit="units/day"
          icon="plan"
          tone={overTarget ? "warn" : "good"}
          hint="To finish at or under target"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Daily consumption"
            description="Units used between consecutive readings this cycle."
          />
          <CardBody>
            <ConsumptionBars series={model.series} limit={12} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Against target" description="Progress for this cycle." />
          <CardBody className="flex flex-col items-center gap-4">
            <ProgressRing
              value={model.unitsUsed}
              max={model.meter.targetUnits}
              label="Used vs target"
            />
            <div className="w-full">
              <ProgressBar
                value={model.unitsUsed}
                max={model.meter.targetUnits}
                label="Units used against target"
                tone={overTarget ? "danger" : risk === "warning" ? "warn" : "brand"}
              />
            </div>
            <dl className="w-full space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-muted">Month-end forecast</dt>
                <dd className="font-medium text-ink">
                  {formatUnits(
                    forecast?.projectedCycleUnits ?? model.projectedCycleUnits,
                  )}{" "}
                  units
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">Status</dt>
                <dd>
                  <RiskBadge status={risk} />
                </dd>
              </div>
            </dl>
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader
          title="Actual vs forecast"
          description={forecast?.label}
        />
        <CardBody>
          {forecast ? <ForecastCompare daily={forecast.daily} /> : null}
        </CardBody>
      </Card>

      <Card className="mt-6">
        <CardHeader
          title="Appliance estimates"
          description="Estimated units/day from your appliance list. Wattage values are editable estimates — not auto-detected."
        />
        <CardBody>
          {model.applianceShares.length === 0 ? (
            <p className="text-sm text-ink-muted">
              No appliances on this meter yet.
            </p>
          ) : (
            <ApplianceBreakdown
              shares={model.applianceShares}
              essentialUnitsPerDay={model.essentialUnitsPerDay}
              flexibleUnitsPerDay={model.flexibleUnitsPerDay}
            />
          )}
        </CardBody>
      </Card>

      <p className="mt-6 text-xs text-ink-muted">
        Planning estimates only. Forecast uses a 7-day moving average fallback
        until the ML endpoint is connected.
      </p>
    </>
  );
}
