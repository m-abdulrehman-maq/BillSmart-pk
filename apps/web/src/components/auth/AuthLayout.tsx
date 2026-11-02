import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface AuthLayoutProps {
  children: ReactNode;
  /** Optional slot above the panel (e.g. a back link). */
  topLeft?: ReactNode;
}

/**
 * The shared frame for all public (pre-auth) pages. On mobile it is a
 * comfortable full-width column on the cream background; on desktop it centres a
 * suitably sized panel with a soft card. No dashboard sidebar or navigation.
 */
export function AuthLayout({ children, topLeft }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-cream-100">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 py-6 sm:px-6 sm:py-10">
        {topLeft ? <div className="mb-4">{topLeft}</div> : null}
        <main
          className={cn(
            "flex flex-1 flex-col justify-center",
            "sm:flex-none sm:rounded-2xl sm:border sm:border-line sm:bg-cream-50 sm:p-8 sm:shadow-sm",
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
