"use client";
/** Client-side auth state (external store) and actions. */
import { useSyncExternalStore } from "react";
import { actions, sync } from "@/lib/storage/store";

export type AuthStatus = { status: "loading" } | { status: "guest" } | { status: "user"; email: string };

let auth: AuthStatus = { status: "loading" };
const listeners = new Set<() => void>();
const LOADING: AuthStatus = { status: "loading" };

function set(next: AuthStatus) {
  auth = next;
  listeners.forEach((l) => l());
}

export function useAuth(): AuthStatus {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => auth,
    () => LOADING,
  );
}

let booted = false;
/** Checks the session once per page load and starts progress sync if signed in. */
export async function bootAuth(): Promise<void> {
  if (booted) return;
  booted = true;
  try {
    const res = await fetch("/api/auth/me", { cache: "no-store" });
    const data = (await res.json()) as { user: { email: string } | null };
    if (data.user) {
      await sync.enable();
      set({ status: "user", email: data.user.email });
    } else {
      set({ status: "guest" });
    }
  } catch {
    set({ status: "guest" });
  }
}

export type AuthError = "invalid_email" | "invalid_password" | "email_taken" | "invalid_credentials" | "rate_limited" | "network" | "unknown";

async function submit(path: "signup" | "login", email: string, password: string): Promise<{ ok: true } | { ok: false; error: AuthError }> {
  try {
    const res = await fetch(`/api/auth/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: AuthError; user?: { email: string } };
    if (!res.ok) return { ok: false, error: data.error ?? "unknown" };
    // Sign-in succeeded: pull saved progress (or upload guest progress) before reporting success.
    await sync.enable();
    set({ status: "user", email: data.user?.email ?? email });
    return { ok: true };
  } catch {
    return { ok: false, error: "network" };
  }
}

export const signUp = (email: string, password: string) => submit("signup", email, password);
export const logIn = (email: string, password: string) => submit("login", email, password);

export async function logOut(): Promise<void> {
  await sync.disable(); // flush, then clear this device
  await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
  set({ status: "guest" });
}

/** Permanently deletes the account, server data and this device's copy. */
export async function deleteAccount(): Promise<boolean> {
  const res = await fetch("/api/auth/account", { method: "DELETE" }).catch(() => null);
  if (!res?.ok) return false;
  sync.stop();
  actions.deleteAll();
  set({ status: "guest" });
  return true;
}

export const AUTH_ERRORS: Record<AuthError, string> = {
  invalid_email: "כתובת האימייל אינה תקינה",
  invalid_password: "הסיסמה חייבת להכיל לפחות 8 תווים",
  email_taken: "כבר קיים חשבון עם האימייל הזה. אפשר להתחבר במקום.",
  invalid_credentials: "אימייל או סיסמה שגויים",
  rate_limited: "יותר מדי ניסיונות. נסו שוב מאוחר יותר.",
  network: "אין חיבור לשרת. בדקו את החיבור ונסו שוב.",
  unknown: "משהו השתבש. נסו שוב.",
};
