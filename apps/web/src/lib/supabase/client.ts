"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabaseConfig } from "@/lib/data/env";
import { ApiError } from "@/lib/data/types";

/** Browser Supabase client (publishable key only — never service_role). */
export function createSupabaseBrowserClient() {
  const cfg = supabaseConfig();
  if (!cfg) {
    throw new ApiError(
      "REAL mode needs NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
  return createBrowserClient(cfg.url, cfg.anonKey);
}
