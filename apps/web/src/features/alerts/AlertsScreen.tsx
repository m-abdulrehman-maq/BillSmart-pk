"use client";

import { useEffect, useState } from "react";
import type { Alert } from "@billsmart/shared";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { Badge } from "@/components/ui/Badge";
import { InfoPanel } from "@/components/ui/InfoPanel";
import { useHousehold } from "@/lib/data/use-household";
import { api } from "@/lib/data/api";
import { deriveAlerts } from "@/lib/data/alerts";

export function AlertsScreen() {
  const { ready, error, meters, readings, appliances, alertRead, asOf, mock } =
    useHousehold();
  const [alerts, setAlerts] = useState<Alert[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const next = await deriveAlerts({
        meters,
        readings,
        appliances,
        asOf,
        alertRead,
      });
      if (cancelled) return;
      setAlerts(next);
    })();
    return () => {
      cancelled = true;
    };
  }, [meters, readings, appliances, asOf, alertRead]);

  const unread = (alerts ?? []).filter((a) => !a.read).length;

  if (!ready) return <LoadingState label="Loading alerts…" />;
  if (error) return <ErrorState message={error} />;

  return (
    <>
      <PageHeader
        title="Alerts"
        badge={mock ? <DemoBadge /> : undefined}
        description="In-app notices when month projection is notice/over, and reading day (5 days before). Push is not sent."
        actions={
          unread > 0 ? (
            <Button
              variant="secondary"
              fullWidth={false}
              className="px-3 py-2"
              onClick={() => void api.markAllAlertsRead()}
            >
              Mark all read
            </Button>
          ) : undefined
        }
      />

      <InfoPanel>
        Push is not sent from this screen. Use Settings → “Enable push hook”
        (browser permission only) when a provider is chosen.
      </InfoPanel>

      {alerts === null ? (
        <div className="mt-6">
          <LoadingState label="Checking projections…" />
        </div>
      ) : alerts.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon="alert"
            title="No alerts right now"
            description="You will see a warning if month projection status is notice or over, or when a reading day is within 5 days."
          />
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {alerts.map((alert) => (
            <li key={alert.id}>
              <Card>
                <CardBody className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-ink">{alert.title}</p>
                      <Badge tone={alert.read ? "neutral" : "warn"}>
                        {alert.read ? "Read" : "Unread"}
                      </Badge>
                      <Badge tone="neutral">
                        {alert.type === "overrun"
                          ? "Predicted overrun"
                          : "Reading date"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-ink-muted">{alert.body}</p>
                  </div>
                  <Button
                    variant="secondary"
                    fullWidth={false}
                    className="px-3 py-2"
                    onClick={() => void api.markAlertRead(alert.id, !alert.read)}
                  >
                    {alert.read ? "Mark unread" : "Mark read"}
                  </Button>
                </CardBody>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
