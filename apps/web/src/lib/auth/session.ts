import { isMockMode, supabaseConfig } from "@/lib/data/env";
import { ensureHouseholdAndMeter } from "@/lib/data/ensure-household";
import { DEMO_USER } from "@/lib/data/seed";
import { listUsers, saveUsers } from "@/lib/data/mock-store";
import { ApiError } from "@/lib/data/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export interface SessionUser {
  email: string;
  name: string;
}

const COOKIE = "billsmart_session";

export async function setSessionCookie(user: SessionUser): Promise<void> {
  await fetch("/api/auth/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(user),
  });
}

export async function clearSessionCookie(): Promise<void> {
  await fetch("/api/auth/session", { method: "DELETE" });
}

export async function signIn(
  email: string,
  password: string,
): Promise<SessionUser> {
  if (isMockMode()) {
    const users = listUsers();
    const found = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
    );
    if (!found || found.password !== password) {
      throw new ApiError("Email or password is incorrect.");
    }
    const user = { email: found.email, name: found.name };
    await setSessionCookie(user);
    return user;
  }

  if (!supabaseConfig()) {
    throw new ApiError("Supabase is not configured for REAL auth.");
  }

  const supabase = createSupabaseBrowserClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error || !data.user) {
    throw new ApiError(
      error?.message ?? "Sign in failed. Check your email and password.",
    );
  }

  const name =
    (typeof data.user.user_metadata?.name === "string"
      ? data.user.user_metadata.name
      : null) ||
    data.user.email?.split("@")[0] ||
    email;
  await ensureHouseholdAndMeter(name);
  return { email: data.user.email ?? email, name };
}

export async function signUp(
  name: string,
  email: string,
  password: string,
): Promise<SessionUser> {
  if (isMockMode()) {
    const users = listUsers();
    if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      throw new ApiError("An account with this email already exists.");
    }
    const next = [
      ...users,
      {
        id: `user-${Date.now()}`,
        email: email.trim().toLowerCase(),
        name: name.trim(),
        password,
      },
    ];
    saveUsers(next);
    const user = { email: email.trim().toLowerCase(), name: name.trim() };
    await setSessionCookie(user);
    return user;
  }

  if (!supabaseConfig()) {
    throw new ApiError("Supabase is not configured for REAL auth.");
  }

  const supabase = createSupabaseBrowserClient();
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { name: name.trim() },
    },
  });
  if (error) {
    throw new ApiError(error.message || "Could not create the account.");
  }
  if (!data.session) {
    throw new ApiError(
      "Account created. Confirm your email (if required), then sign in.",
    );
  }

  await ensureHouseholdAndMeter(name.trim());
  return {
    email: data.user?.email ?? email.trim(),
    name: name.trim(),
  };
}

export async function requestPasswordReset(email: string): Promise<void> {
  if (isMockMode()) {
    throw new ApiError(
      "Password reset is not sent in demo mode. Sign in with demo@billsmart.pk / demo1234.",
    );
  }
  if (!supabaseConfig()) {
    throw new ApiError("Supabase is not configured for REAL auth.");
  }
  const supabase = createSupabaseBrowserClient();
  const redirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}/login`
      : undefined;
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo,
  });
  if (error) throw new ApiError(error.message);
}

export async function signOut(): Promise<void> {
  if (isMockMode()) {
    await clearSessionCookie();
    return;
  }
  try {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
  } finally {
    await clearSessionCookie();
  }
}

export function demoHint(): string {
  return `Demo: ${DEMO_USER.email} / ${DEMO_USER.password}`;
}

export { COOKIE };
