import type { Metadata } from "next";
import { ReadingsScreen } from "@/features/readings/ReadingsScreen";

export const metadata: Metadata = { title: "Daily readings" };

export default function ReadingsPage() {
  return <ReadingsScreen />;
}
