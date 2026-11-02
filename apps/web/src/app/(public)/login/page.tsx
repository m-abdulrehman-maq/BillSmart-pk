import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <AuthLayout>
      <AuthHeader
        icon="bolt"
        title="Welcome back"
        subtitle="Sign in to your Electricity Manager account"
      />
      <LoginForm />
    </AuthLayout>
  );
}
