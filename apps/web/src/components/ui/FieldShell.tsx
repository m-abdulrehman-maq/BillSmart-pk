import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "@/components/icons";

interface FieldShellProps {
  /** Input id — the error message is wired to it via aria-describedby. */
  id: string;
  icon?: IconName;
  error?: string;
  /** Label + input column. */
  children: ReactNode;
  /** Optional trailing control (e.g. a password visibility toggle). */
  trailing?: ReactNode;
}

/**
 * The bordered, cream input box used by every auth field: a left icon, the
 * label/input column, an optional trailing control, and an inline error with a
 * clear focus ring. Shared by FormField and PasswordField for a consistent look.
 */
export function FieldShell({
  id,
  icon,
  error,
  children,
  trailing,
}: FieldShellProps) {
  return (
    <div>
      <div
        className={cn(
          "flex items-center gap-3 rounded-xl border bg-cream-50 px-3.5 py-2.5 transition-colors",
          "focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/30",
          error ? "border-danger" : "border-line",
        )}
      >
        {icon ? (
          <Icon
            name={icon}
            width={18}
            height={18}
            className="shrink-0 text-ink-muted"
          />
        ) : null}
        <div className="min-w-0 flex-1">{children}</div>
        {trailing}
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
