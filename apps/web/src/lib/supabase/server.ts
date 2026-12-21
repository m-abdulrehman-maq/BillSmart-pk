import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseConfig } from "@/lib/data/env";
import { ApiError } from "@/lib/data/types";

/** Server Supabase client for Route Handlers / Server Components. */
export async function createSupabaseServerClient() {
  const cfg = supabaseConfig();
  if (!cfg) {
    throw new ApiError(
      "REAL mode needs NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
  const cookieStore = await cookies();
  return createServerClient(cfg.url, cfg.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component — middleware will refresh the session.
        }
      },
    },
  });
}
