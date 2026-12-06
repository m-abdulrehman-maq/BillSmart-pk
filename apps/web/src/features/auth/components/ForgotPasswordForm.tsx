"use client";

import { useState, type FormEvent } from "react";
import { FormField } from "@/components/ui/FormField";
import { Button } from "@/components/ui/Button";
import { InfoPanel } from "@/components/ui/InfoPanel";
import { compactErrors, emailError } from "@/features/auth/validation";
import { requestPasswordReset } from "@/lib/auth/session";
import { isMockMode } from "@/lib/data/env";

interface Errors {
  email?: string;
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = compactErrors({ email: emailError(email) });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setNotice(null);
      return;
    }

    if (isMockMode()) {
      setNotice(
        "No reset email is sent in demo mode. Sign in with demo@billsmart.pk / demo1234.",
      );
      return;
    }

    setPending(true);
    try {
      await requestPasswordReset(email);
      setNotice(
        "If that email is registered, Supabase will send a reset link. Check inbox and spam.",
      );
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Could not send reset email.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <FormField
        id="forgot-email"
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

      <Button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send reset link"}
      </Button>

      {notice ? <InfoPanel role="status">{notice}</InfoPanel> : null}

      <InfoPanel>
        {isMockMode()
          ? "Demo mode does not send email. Use the demo login on the sign-in page."
          : "Password reset uses Supabase Auth. Configure the Site URL and redirect URLs in the Supabase dashboard."}
      </InfoPanel>
    </form>
  );
}
