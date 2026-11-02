import type { ChangeEvent, HTMLInputTypeAttribute } from "react";
import { FieldShell } from "@/components/ui/FieldShell";
import type { IconName } from "@/components/icons";

interface FormFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  type?: HTMLInputTypeAttribute;
  icon?: IconName;
  error?: string;
  required?: boolean;
  autoComplete?: string;
  placeholder?: string;
  inputMode?: "text" | "email" | "numeric" | "decimal";
  name?: string;
  min?: number | string;
  max?: number | string;
  step?: number | string;
}

/**
 * A labeled text/email input. The label sits inside the bordered box above the
 * value; errors render inline and are wired for screen readers.
 */
export function FormField({
  id,
  label,
  value,
  onChange,
  type = "text",
  icon,
  error,
  required,
  autoComplete,
  placeholder,
  inputMode,
  name,
  min,
  max,
  step,
}: FormFieldProps) {
  return (
    <FieldShell id={id} icon={icon} error={error}>
      <label
        htmlFor={id}
        className="block text-[11px] font-medium text-ink-muted"
      >
        {label}
      </label>
      <input
        id={id}
        name={name ?? id}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        aria-required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        inputMode={inputMode}
        min={min}
        max={max}
        step={step}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted/50"
      />
    </FieldShell>
  );
}
