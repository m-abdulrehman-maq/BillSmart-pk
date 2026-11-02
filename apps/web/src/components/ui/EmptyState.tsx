import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";

interface EmptyStateProps {
  icon: IconName;
  title: string;
  description: string;
  /** Optional note clarifying this is a planned feature, not a failure. */
  note?: ReactNode;
  action?: ReactNode;
}

/**
 * A clearly-labeled empty state for routes whose features are planned but not
 * yet built. Communicates intent without pretending data exists.
 */
export function EmptyState({
  icon,
  title,
  description,
  note,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-cream-50 px-6 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        <Icon name={icon} width={24} height={24} />
      </span>
      <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-ink-muted">{description}</p>
      {note ? (
        <p className="mt-4 max-w-md text-xs text-ink-muted">{note}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
