import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { BackLink } from "@/components/auth/BackLink";
import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <AuthLayout>
      <AuthHeader
        icon="mail"
        title="Reset your password"
        subtitle="Enter your email address and we'll send you a link to reset your password."
      />
      <ForgotPasswordForm />
      <div className="mt-6 text-center">
        <BackLink
          href="/login"
          label="Back to sign in"
          icon="chevronLeft"
        />
      </div>
    </AuthLayout>
  );
}
