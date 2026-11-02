import { Icon, type IconName } from "@/components/icons";

interface AuthHeaderProps {
  icon: IconName;
  title: string;
  subtitle: string;
}

/**
 * The centred header used by the sign-in, register and reset screens: a soft
 * circular icon, a title, and supporting text.
 */
export function AuthHeader({ icon, title, subtitle }: AuthHeaderProps) {
  return (
    <div className="mb-6 flex flex-col items-center text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <Icon name={icon} width={28} height={28} />
      </span>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink">
        {title}
      </h1>
      <p className="mt-1.5 max-w-xs text-sm text-ink-muted">{subtitle}</p>
    </div>
  );
}
