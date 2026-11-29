import type { RiskStatus } from "@billsmart/shared";
import { Badge } from "@/components/ui/Badge";

const copy: Record<RiskStatus, { label: string; tone: "brand" | "warn" | "danger" }> = {
  safe: { label: "Safe", tone: "brand" },
  warning: { label: "Close to your target", tone: "warn" },
  over: { label: "Over target", tone: "danger" },
};

export function RiskBadge({ status }: { status: RiskStatus }) {
  const item = copy[status];
  return <Badge tone={item.tone}>{item.label}</Badge>;
}
