import type { Metadata } from "next";
import { MetersScreen } from "@/features/meters/MetersScreen";

export const metadata: Metadata = { title: "Meters" };

export default function MetersPage() {
  return <MetersScreen />;
}
