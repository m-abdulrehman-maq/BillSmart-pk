import type { Metadata } from "next";
import { AppliancesScreen } from "@/features/appliances/AppliancesScreen";

export const metadata: Metadata = { title: "Appliances" };

export default function AppliancesPage() {
  return <AppliancesScreen />;
}
