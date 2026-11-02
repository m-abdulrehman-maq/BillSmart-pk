import type { ChangeEvent, ReactNode } from "react";
import { FieldShell } from "@/components/ui/FieldShell";
import type { IconName } from "@/components/icons";

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  children: ReactNode;
  error?: string;
  required?: boolean;
  icon?: IconName;
}

export function SelectField({
  id,
  label,
  value,
  onChange,
  children,
  error,
  required,
  icon,
}: SelectFieldProps) {
  return (
    <FieldShell id={id} icon={icon} error={error}>
      <label htmlFor={id} className="block text-[11px] font-medium text-ink-muted">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={onChange}
        required={required}
        aria-required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="w-full bg-transparent text-sm text-ink outline-none"
      >
        {children}
      </select>
    </FieldShell>
  );
}
