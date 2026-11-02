import type { Metadata } from "next";
import { PlanScreen } from "@/features/plan/PlanScreen";

export const metadata: Metadata = { title: "Daily plan" };

export default function PlanPage() {
  return <PlanScreen />;
}
