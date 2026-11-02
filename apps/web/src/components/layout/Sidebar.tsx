import { Brand } from "@/components/layout/Brand";
import { NavLinks } from "@/components/layout/NavLinks";
import { UserFooter } from "@/components/layout/UserFooter";
import { site } from "@/config/site";

/** Fixed desktop sidebar (hidden below the `lg` breakpoint). */
export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-line bg-cream-50 lg:flex">
      <div className="flex h-16 items-center border-b border-line px-5">
        <Brand href="/dashboard" />
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <NavLinks />
      </div>
      <p className="px-5 py-2 text-xs text-ink-muted">{site.tagline}</p>
      <UserFooter />
    </aside>
  );
}
