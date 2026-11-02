import type { Metadata } from "next";
import { SheddingScreen } from "@/features/shedding/SheddingScreen";

export const metadata: Metadata = { title: "Load-shedding" };

export default function LoadSheddingPage() {
  return <SheddingScreen />;
}
