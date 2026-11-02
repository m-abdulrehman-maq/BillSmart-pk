"use client";

import { useState, type ChangeEvent } from "react";
import { FieldShell } from "@/components/ui/FieldShell";
import { Icon } from "@/components/icons";

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  required?: boolean;
  autoComplete?: string;
  /** Optional helper text shown under the field (e.g. the length rule). */
  hint?: string;
  name?: string;
}

/**
 * A password input with its own independent visibility toggle. Each instance
 * manages its own show/hide state, so multiple password fields on one form
 * toggle independently.
 */
export function PasswordField({
  id,
  label,
  value,
  onChange,
  error,
  required,
  autoComplete,
  hint,
  name,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const describedBy =
    [error ? `${id}-error` : null, hint ? `${id}-hint` : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div>
      <FieldShell
        id={id}
        icon="lock"
        error={error}
        trailing={
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-brand-50 hover:text-brand-700"
          >
            <Icon name={visible ? "eyeOff" : "eye"} width={18} height={18} />
          </button>
        }
      >
        <label
          htmlFor={id}
          className="block text-[11px] font-medium text-ink-muted"
        >
          {label}
        </label>
        <input
          id={id}
          name={name ?? id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          required={required}
          aria-required={required}
          autoComplete={autoComplete}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted/50"
        />
      </FieldShell>
      {hint && !error ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-ink-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
