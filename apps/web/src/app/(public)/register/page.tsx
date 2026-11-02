import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { BackLink } from "@/components/auth/BackLink";
import { RegisterForm } from "@/features/auth/components/RegisterForm";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <AuthLayout topLeft={<BackLink href="/login" label="Back" />}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Start managing your household electricity usage.
        </p>
      </div>
      <RegisterForm />
    </AuthLayout>
  );
}
