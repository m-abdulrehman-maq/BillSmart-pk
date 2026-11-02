"use client";

import { useState, type FormEvent } from "react";
import { FormField } from "@/components/ui/FormField";
import { PasswordField } from "@/components/ui/PasswordField";
import { Button } from "@/components/ui/Button";
import { InfoPanel } from "@/components/ui/InfoPanel";
import {
  compactErrors,
  confirmPasswordError,
  emailError,
  passwordError,
  PASSWORD_MIN_LENGTH,
  requiredError,
} from "@/features/auth/validation";
import { signUp } from "@/lib/auth/session";
import { useRouter } from "next/navigation";

interface Errors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  agreed?: string;
}

export function RegisterForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = compactErrors({
      fullName: requiredError(fullName, "Full name"),
      email: emailError(email),
      password: passwordError(password),
      confirmPassword: confirmPasswordError(password, confirmPassword),
      agreed: agreed
        ? undefined
        : "You must agree before creating an account.",
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setNotice(null);
      return;
    }
    setPending(true);
    try {
      await signUp(fullName, email, password);
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Could not create account.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <FormField
        id="register-name"
        label="Full name"
        icon="user"
        value={fullName}
        onChange={(e) => {
          setFullName(e.target.value);
          setErrors((prev) => ({ ...prev, fullName: undefined }));
        }}
        error={errors.fullName}
        required
        autoComplete="name"
      />

      <FormField
        id="register-email"
        label="Email address"
        type="email"
        icon="mail"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setErrors((prev) => ({ ...prev, email: undefined }));
        }}
        error={errors.email}
        required
        autoComplete="email"
        inputMode="email"
      />

      <PasswordField
        id="register-password"
        label="Password"
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          setErrors((prev) => ({ ...prev, password: undefined }));
        }}
        error={errors.password}
        required
        autoComplete="new-password"
        hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}
      />

      <PasswordField
        id="register-confirm"
        label="Confirm password"
        value={confirmPassword}
        onChange={(e) => {
          setConfirmPassword(e.target.value);
          setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
        }}
        error={errors.confirmPassword}
        required
        autoComplete="new-password"
      />

      <div>
        <label className="flex items-start gap-2.5 text-sm text-ink-muted">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => {
              setAgreed(e.target.checked);
              setErrors((prev) => ({ ...prev, agreed: undefined }));
            }}
            required
            aria-invalid={errors.agreed ? true : undefined}
            aria-describedby={errors.agreed ? "register-agree-error" : undefined}
            className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600"
          />
          <span>
            I agree to the{" "}
            <span className="font-medium text-brand-700">Terms of Service</span>{" "}
            and{" "}
            <span className="font-medium text-brand-700">Privacy Policy</span>.
          </span>
        </label>
        {errors.agreed ? (
          <p
            id="register-agree-error"
            role="alert"
            className="mt-1.5 text-xs text-danger"
          >
            {errors.agreed}
          </p>
        ) : null}
        <p className="mt-1.5 text-xs text-ink-muted">
          These documents are pending and will be published before launch.
        </p>
      </div>

      {notice ? <InfoPanel role="status">{notice}</InfoPanel> : null}

      <Button type="submit" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}
