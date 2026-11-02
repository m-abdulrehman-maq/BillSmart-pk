"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { FormField } from "@/components/ui/FormField";
import { PasswordField } from "@/components/ui/PasswordField";
import { Button, ButtonLink } from "@/components/ui/Button";
import { InfoPanel } from "@/components/ui/InfoPanel";
import {
  compactErrors,
  emailError,
  requiredError,
} from "@/features/auth/validation";
import { demoHint, signIn } from "@/lib/auth/session";
import { isMockMode } from "@/lib/data/env";
import { useRouter } from "next/navigation";

interface Errors {
  email?: string;
  password?: string;
}

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = compactErrors({
      email: emailError(email),
      // On sign in we only require a password was entered (no length rule here).
      password: requiredError(password, "Password"),
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setNotice(null);
      return;
    }
    setPending(true);
    try {
      await signIn(email, password);
      const nextPath =
        new URLSearchParams(window.location.search).get("next") ?? "/dashboard";
      router.push(nextPath);
      router.refresh();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <FormField
        id="login-email"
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
        id="login-password"
        label="Password"
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          setErrors((prev) => ({ ...prev, password: undefined }));
        }}
        error={errors.password}
        required
        autoComplete="current-password"
      />

      <div className="-mt-1 text-right">
        <Link
          href="/forgot-password"
          className="text-sm font-medium text-brand-600 hover:text-brand-700"
        >
          Forgot password?
        </Link>
      </div>

      {notice ? <InfoPanel role="status">{notice}</InfoPanel> : null}
      {isMockMode() ? (
        <p className="text-xs text-ink-muted">{demoHint()}</p>
      ) : null}

      <Button type="submit" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>

      <div className="flex items-center gap-3 py-1" aria-hidden="true">
        <span className="h-px flex-1 bg-line" />
        <span className="text-xs font-medium uppercase tracking-wide text-ink-muted">
          or
        </span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <ButtonLink href="/register" variant="secondary" icon="user">
        Create account
      </ButtonLink>
    </form>
  );
}
