
"use client";

import { useEffect, type ReactNode } from "react";
import { getThemePreference, setThemePreference } from "@/lib/data/mock-store";
import { hydrateMockStore } from "@/lib/data/mock-store";
import { isMockMode } from "@/lib/data/env";

export function AppProviders({ children }: { children: ReactNode }) {
  useEffect(() => {
    setThemePreference(getThemePreference());
    if (isMockMode()) hydrateMockStore();
  }, []);

  return children;
}
