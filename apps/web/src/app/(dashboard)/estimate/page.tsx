import type { Metadata } from "next";
import { EstimateScreen } from "@/features/estimate/EstimateScreen";

export const metadata: Metadata = { title: "Bill estimate" };

export default function EstimatePage() {
  return <EstimateScreen />;
}
