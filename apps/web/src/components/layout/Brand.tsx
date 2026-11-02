import Link from "next/link";
import { Icon } from "@/components/icons";
import { site } from "@/config/site";

/** The BillSmart wordmark: a green bolt tile plus the product name. */
export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5"
      aria-label={`${site.name} home`}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-cream-50">
        <Icon name="bolt" width={18} height={18} />
      </span>
      <span className="text-lg font-semibold tracking-tight text-ink">
        Bill<span className="text-brand-600">Smart</span>
      </span>
    </Link>
  );
}
