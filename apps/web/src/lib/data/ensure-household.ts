import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { ApiError } from "@/lib/data/types";
import type { DbHousehold } from "@/lib/data/mappers";

/**
 * First login / register: create a household and one meter (target 200)
 * when the user has none yet.
 */
export async function ensureHouseholdAndMeter(displayName?: string) {
  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    throw new ApiError("You must be signed in.");
  }

  const { data: existing, error: listError } = await supabase
    .from("households")
    .select("id, owner_id, name, created_at")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1);

  if (listError) throw new ApiError(listError.message);

  let household = (existing?.[0] as DbHousehold | undefined) ?? null;

  if (!household) {
    const name =
      displayName?.trim() ||
      (typeof user.user_metadata?.name === "string"
        ? user.user_metadata.name
        : null) ||
      "My household";
    const { data: created, error: createError } = await supabase
      .from("households")
      .insert({ name, owner_id: user.id })
      .select("id, owner_id, name, created_at")
      .single();
    if (createError || !created) {
      throw new ApiError(createError?.message ?? "Could not create household.");
    }
    household = created as DbHousehold;
  }

  const { data: meters, error: metersError } = await supabase
    .from("meters")
    .select("id")
    .eq("household_id", household.id)
    .limit(1);

  if (metersError) throw new ApiError(metersError.message);

  if (!meters || meters.length === 0) {
    const { error: meterError } = await supabase.from("meters").insert({
      household_id: household.id,
      name: "Main meter",
      connection_type: "domestic",
      billing_cycle_day: 1,
      baseline_units: 200,
      target_units: 200,
    });
    if (meterError) throw new ApiError(meterError.message);
  }

  return household;
}
