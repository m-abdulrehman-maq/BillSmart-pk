import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";

/**
 * Layout for the authenticated dashboard area. The responsive sidebar/drawer
 * frame lives here so the public (pre-auth) pages never render it.
 */
export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}
