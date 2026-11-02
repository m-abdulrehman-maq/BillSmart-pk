import Link from "next/link";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "@/components/icons";

interface BackLinkProps {
  href: string;
  label: string;
  icon?: IconName;
  className?: string;
}

/** A small, accessible "go back" link with a leading icon. */
export function BackLink({
  href,
  label,
  icon = "arrowLeft",
  className,
}: BackLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink",
        className,
      )}
    >
      <Icon name={icon} width={18} height={18} />
      <span>{label}</span>
    </Link>
  );
}
