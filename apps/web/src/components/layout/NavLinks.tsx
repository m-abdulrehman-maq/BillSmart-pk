"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "@/config/nav";
import { Icon } from "@/components/icons";
import { cn } from "@/lib/cn";

/** True when `href` is the active route (exact match, with "/" special-cased). */
function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

interface NavLinksProps {
  /** Called after a link is chosen — used to close the mobile drawer. */
  onNavigate?: () => void;
}

/** The primary navigation list, shared by the sidebar and the mobile drawer. */
export function NavLinks({ onNavigate }: NavLinksProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary" className="flex flex-col gap-1">
      {navItems.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-brand-500 text-cream-50"
                : "text-ink-muted hover:bg-brand-50 hover:text-brand-700",
            )}
          >
            <Icon name={item.icon} width={18} height={18} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
