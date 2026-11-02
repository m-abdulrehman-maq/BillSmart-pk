import { isMockMode, supabaseConfig } from "@/lib/data/env";
import { DEMO_USER } from "@/lib/data/seed";
import { listUsers, saveUsers } from "@/lib/data/mock-store";
import { ApiError } from "@/lib/data/types";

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

export async function signIn(email: string, password: string): Promise<SessionUser> {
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

  const cfg = supabaseConfig();
  if (!cfg) {
    throw new ApiError("Supabase is not configured for REAL auth.");
  }
  const response = await fetch(`${cfg.url}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      apikey: cfg.anonKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) {
    throw new ApiError("Sign in failed. Check your email and password.");
  }
  const user = { email, name: email.split("@")[0] ?? email };
  await setSessionCookie(user);
  return user;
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

  const cfg = supabaseConfig();
  if (!cfg) {
    throw new ApiError("Supabase is not configured for REAL auth.");
  }
  const response = await fetch(`${cfg.url}/auth/v1/signup`, {
    method: "POST",
    headers: {
      apikey: cfg.anonKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
      data: { name },
    }),
  });
  if (!response.ok) {
    throw new ApiError("Could not create the account.");
  }
  const user = { email, name };
  await setSessionCookie(user);
  return user;
}

export async function signOut(): Promise<void> {
  await clearSessionCookie();
}

export function demoHint(): string {
  return `Demo: ${DEMO_USER.email} / ${DEMO_USER.password}`;
}

export { COOKIE };
