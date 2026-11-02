import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "@/components/icons";

type Variant = "primary" | "secondary" | "danger" | "ghost";

const base =
  "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary: "bg-brand-600 text-cream-50 hover:bg-brand-700",
  secondary: "border border-line bg-cream-50 text-ink hover:bg-brand-50",
  danger: "bg-danger text-cream-50 hover:opacity-90",
  ghost: "text-ink-muted hover:bg-brand-50 hover:text-brand-700",
};

interface SharedProps {
  variant?: Variant;
  fullWidth?: boolean;
  icon?: IconName;
  children: ReactNode;
  className?: string;
}

/** A button-styled form control (submit / action). */
export function Button({
  variant = "primary",
  fullWidth = true,
  icon,
  children,
  className,
  type = "button",
  ...rest
}: SharedProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={cn(base, variants[variant], fullWidth && "w-full", className)}
      {...rest}
    >
      {icon ? <Icon name={icon} width={18} height={18} /> : null}
      {children}
    </button>
  );
}

/** A link styled as a button (navigation CTA). */
export function ButtonLink({
  href,
  variant = "primary",
  fullWidth = true,
  icon,
  children,
  className,
}: SharedProps & { href: string }) {
  return (
    <Link
      href={href}
      className={cn(base, variants[variant], fullWidth && "w-full", className)}
    >
      {icon ? <Icon name={icon} width={18} height={18} /> : null}
      {children}
    </Link>
  );
}
