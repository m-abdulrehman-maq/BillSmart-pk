import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "@/components/icons";

interface InfoPanelProps {
  children: ReactNode;
  /** Use "status" for live messages announced to screen readers. */
  role?: "note" | "status";
  className?: string;
}

/** A soft, icon-led informational panel. */
export function InfoPanel({ children, role = "note", className }: InfoPanelProps) {
  return (
    <div
      role={role === "status" ? "status" : undefined}
      className={cn(
        "flex items-start gap-2.5 rounded-xl border border-brand-100 bg-brand-50 px-3.5 py-3 text-xs leading-relaxed text-brand-700",
        className,
      )}
    >
      <Icon name="info" width={16} height={16} className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
