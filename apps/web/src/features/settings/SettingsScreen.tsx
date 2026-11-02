"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Meter, TariffConfig, TariffSlab } from "@billsmart/shared";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { InfoPanel } from "@/components/ui/InfoPanel";
import { Badge } from "@/components/ui/Badge";
import { useHousehold } from "@/lib/data/use-household";
import { api } from "@/lib/data/api";
import { getThemePreference, setThemePreference } from "@/lib/data/mock-store";
import { signOut } from "@/lib/auth/session";
import {
  requestPushPermission,
  type PushHookResult,
} from "@/lib/notifications/push";

export function SettingsScreen() {
  const router = useRouter();
  const { ready, error, meters, tariff, mock } = useHousehold();
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    typeof window === "undefined" ? "light" : getThemePreference(),
  );
  const [push, setPush] = useState<PushHookResult>("unsupported");
  const [notice, setNotice] = useState<string | null>(null);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    setThemePreference(next);
  }

  async function onLogout() {
    await signOut();
    router.push("/login");
    router.refresh();
  }

  if (!ready) return <LoadingState label="Loading settings…" />;
  if (error) return <ErrorState message={error} />;

  return (
    <>
      <PageHeader
        title="Settings"
        badge={mock ? <DemoBadge /> : undefined}
        description="Targets, placeholder tariff, theme, and demo data."
        actions={
          <Button
            variant="secondary"
            fullWidth={false}
            className="px-3 py-2"
            onClick={() => void onLogout()}
          >
            Log out
          </Button>
        }
      />

      {notice ? <InfoPanel role="status">{notice}</InfoPanel> : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Unit targets" />
          <CardBody>
            <TargetForm
              key={meters.map((m) => `${m.id}:${m.targetUnits}`).join("|")}
              meters={meters}
              onSaved={() => setNotice("Targets saved.")}
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Appearance" />
          <CardBody className="space-y-3">
            <p className="text-sm text-ink-muted">
              Current theme: <strong>{theme}</strong>
            </p>
            <Button variant="secondary" type="button" onClick={toggleTheme}>
              Switch to {theme === "light" ? "dark" : "light"} theme
            </Button>
            <p className="text-xs text-ink-muted">
              Push permission: {push}. This only requests the browser
              permission — no notifications are sent.
            </p>
            <Button
              variant="ghost"
              type="button"
              onClick={() => {
                void requestPushPermission().then((value) => {
                  setPush(value);
                });
              }}
            >
              Enable push hook
            </Button>
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader
          title="Tariff config (placeholder)"
          description="Verify with current NEPRA/DISCO tariff. Do not treat as official."
        />
        <CardBody>
          <TariffForm
            key={`${tariff.fpaPkrPerUnit}-${tariff.gstPercent}-${tariff.fixedChargePkr}`}
            tariff={tariff}
            onSaved={() => setNotice("Tariff saved (placeholder rates).")}
          />
        </CardBody>
      </Card>

      {mock ? (
        <Card className="mt-6">
          <CardHeader title="Demo data" />
          <CardBody className="flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              onClick={() => {
                void api.loadDemoData().then(() => {
                  setNotice("Demo data loaded.");
                });
              }}
            >
              Load demo data
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                void api.resetDemoData().then(() => {
                  setNotice("Demo data reset.");
                });
              }}
            >
              Reset demo
            </Button>
          </CardBody>
        </Card>
      ) : (
        <p className="mt-6 text-xs text-ink-muted">
          REAL mode — demo load/reset is disabled.
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        <Badge tone="brand">Region: Pakistan</Badge>
        <Badge tone="brand">Currency: PKR</Badge>
      </div>
    </>
  );
}

function TargetForm({
  meters,
  onSaved,
}: {
  meters: Meter[];
  onSaved: () => void;
}) {
  const [targets, setTargets] = useState<Record<string, string>>(() => {
    const next: Record<string, string> = {};
    for (const meter of meters) next[meter.id] = String(meter.targetUnits);
    return next;
  });

  async function saveTargets(event: FormEvent) {
    event.preventDefault();
    for (const meter of meters) {
      const value = Number(targets[meter.id]);
      if (!Number.isFinite(value) || value <= 0) continue;
      await api.updateMeter(meter.id, { targetUnits: value });
    }
    onSaved();
  }

  return (
    <form onSubmit={saveTargets} className="flex flex-col gap-3">
      {meters.map((meter) => (
        <FormField
          key={meter.id}
          id={`target-${meter.id}`}
          label={`${meter.name} (units)`}
          type="number"
          min={1}
          value={targets[meter.id] ?? ""}
          onChange={(e) =>
            setTargets((prev) => ({
              ...prev,
              [meter.id]: e.target.value,
            }))
          }
        />
      ))}
      <Button type="submit">Save targets</Button>
    </form>
  );
}

function TariffForm({
  tariff,
  onSaved,
}: {
  tariff: TariffConfig;
  onSaved: () => void;
}) {
  const [slabs, setSlabs] = useState<TariffSlab[]>(() =>
    tariff.slabs.map((s) => ({ ...s })),
  );
  const [fpa, setFpa] = useState(String(tariff.fpaPkrPerUnit));
  const [gst, setGst] = useState(String(tariff.gstPercent));
  const [fixed, setFixed] = useState(String(tariff.fixedChargePkr));

  async function saveTariff(event: FormEvent) {
    event.preventDefault();
    const next: TariffConfig = {
      ...tariff,
      fpaPkrPerUnit: Number(fpa),
      gstPercent: Number(gst),
      fixedChargePkr: Number(fixed),
      slabs: slabs.map((s) => ({
        ...s,
        minUnits: Number(s.minUnits),
        maxUnits: s.maxUnits === null ? null : Number(s.maxUnits),
        ratePkr: Number(s.ratePkr),
      })),
    };
    await api.updateTariff(next);
    onSaved();
  }

  return (
    <form onSubmit={saveTariff} className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <FormField
          id="fpa"
          label="FPA (PKR / unit)"
          type="number"
          step="0.01"
          value={fpa}
          onChange={(e) => setFpa(e.target.value)}
        />
        <FormField
          id="gst"
          label="GST (%)"
          type="number"
          step="0.1"
          value={gst}
          onChange={(e) => setGst(e.target.value)}
        />
        <FormField
          id="fixed"
          label="Fixed charges (PKR)"
          type="number"
          step="1"
          value={fixed}
          onChange={(e) => setFixed(e.target.value)}
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[28rem] text-sm">
          <thead>
            <tr className="text-left text-xs uppercase text-ink-muted">
              <th className="py-2">Min</th>
              <th className="py-2">Max (blank = open)</th>
              <th className="py-2">PKR / unit</th>
            </tr>
          </thead>
          <tbody>
            {slabs.map((slab, index) => (
              <tr key={`${slab.minUnits}-${index}`}>
                <td className="py-1 pr-2">
                  <input
                    aria-label={`Slab ${index + 1} min`}
                    className="w-full rounded-lg border border-line bg-cream-50 px-2 py-1"
                    type="number"
                    value={slab.minUnits}
                    onChange={(e) => {
                      const copy = [...slabs];
                      copy[index] = {
                        ...slab,
                        minUnits: Number(e.target.value),
                      };
                      setSlabs(copy);
                    }}
                  />
                </td>
                <td className="py-1 pr-2">
                  <input
                    aria-label={`Slab ${index + 1} max`}
                    className="w-full rounded-lg border border-line bg-cream-50 px-2 py-1"
                    type="number"
                    value={slab.maxUnits ?? ""}
                    onChange={(e) => {
                      const copy = [...slabs];
                      copy[index] = {
                        ...slab,
                        maxUnits:
                          e.target.value === "" ? null : Number(e.target.value),
                      };
                      setSlabs(copy);
                    }}
                  />
                </td>
                <td className="py-1">
                  <input
                    aria-label={`Slab ${index + 1} rate`}
                    className="w-full rounded-lg border border-line bg-cream-50 px-2 py-1"
                    type="number"
                    step="0.01"
                    value={slab.ratePkr}
                    onChange={(e) => {
                      const copy = [...slabs];
                      copy[index] = {
                        ...slab,
                        ratePkr: Number(e.target.value),
                      };
                      setSlabs(copy);
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Button type="submit">Save tariff</Button>
    </form>
  );
}
