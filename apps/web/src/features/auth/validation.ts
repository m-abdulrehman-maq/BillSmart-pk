/**
 * Client-side validation for the public auth forms.
 *
 * These checks are for UX only — real authentication (and server-side
 * validation) will be connected in a later milestone. Each function returns an
 * error message string, or `undefined` when the value is valid.
 */

/** Documented minimum password length used across the auth forms. */
export const PASSWORD_MIN_LENGTH = 8;

// Pragmatic email shape check: non-empty local part, "@", domain with a dot.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The honest status shown after a valid submission (auth not yet connected). */
export const AUTH_PENDING_MESSAGE =
  "Authentication will be connected in the next step.";

export function requiredError(
  value: string,
  label: string,
): string | undefined {
  return value.trim().length === 0 ? `${label} is required.` : undefined;
}

export function emailError(value: string): string | undefined {
  if (value.trim().length === 0) return "Email address is required.";
  if (!EMAIL_PATTERN.test(value.trim())) {
    return "Enter a valid email address.";
  }
  return undefined;
}

export function passwordError(value: string): string | undefined {
  if (value.length === 0) return "Password is required.";
  if (value.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`;
  }
  return undefined;
}

export function confirmPasswordError(
  password: string,
  confirm: string,
): string | undefined {
  if (confirm.length === 0) return "Please re-enter your password.";
  if (password !== confirm) return "Passwords do not match.";
  return undefined;
}

/** Drop keys whose value is `undefined` so an "errors" object is empty if clean. */
export function compactErrors<T extends Record<string, string | undefined>>(
  errors: T,
): Partial<Record<keyof T, string>> {
  const result: Partial<Record<keyof T, string>> = {};
  for (const key of Object.keys(errors) as Array<keyof T>) {
    const value = errors[key];
    if (value) result[key] = value;
  }
  return result;
}
