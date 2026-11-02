"use client";

import { useState, type FormEvent } from "react";
import { FormField } from "@/components/ui/FormField";
import { Button } from "@/components/ui/Button";
import { InfoPanel } from "@/components/ui/InfoPanel";
import { compactErrors, emailError } from "@/features/auth/validation";

interface Errors {
  email?: string;
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = compactErrors({ email: emailError(email) });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setNotice(null);
      return;
    }
    setNotice(
      "No reset email is sent in this build. In demo mode sign in with demo@billsmart.pk / demo1234.",
    );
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

      <Button type="submit">Send reset link</Button>

      {notice ? <InfoPanel role="status">{notice}</InfoPanel> : null}

      <InfoPanel>
        When password reset is connected, we&apos;ll email a secure link to the
        address above. You&apos;d then check your inbox (and spam folder) to
        continue. No email is sent yet.
      </InfoPanel>
    </form>
  );
}
