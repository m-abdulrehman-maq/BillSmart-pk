import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Brand } from "@/components/layout/Brand";
import { ButtonLink } from "@/components/ui/Button";
import { HouseIllustration } from "@/components/auth/HouseIllustration";
import { Icon, type IconName } from "@/components/icons";

export const metadata: Metadata = { title: "Welcome" };

function FeatureRow({
  icon,
  title,
  description,
}: {
  icon: IconName;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <Icon name={icon} width={20} height={20} />
      </span>
      <div>
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        <p className="mt-0.5 text-sm text-ink-muted">{description}</p>
      </div>
    </div>
  );
}

export default function WelcomePage() {
  return (
    <AuthLayout>
      <div className="flex flex-col gap-6">
        <Brand />

        <div>
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-ink">
            Electricity
            <br />
            Manager
          </h1>
          <p className="mt-2 text-base text-ink-muted">
            Smarter usage for a brighter tomorrow
          </p>
        </div>

        <HouseIllustration className="h-auto w-full" />

        <div className="flex flex-col gap-4">
          <FeatureRow
            icon="chartBar"
            title="Understand your energy"
            description="Track usage for each meter and see clear insights."
          />
          <FeatureRow
            icon="calendar"
            title="Plan your daily usage"
            description="Set goals, stay within budget and avoid high bills."
          />
        </div>

        <ButtonLink href="/login">Get started</ButtonLink>
      </div>
    </AuthLayout>
  );
}
