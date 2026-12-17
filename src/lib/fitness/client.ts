"use client";
import { useCallback, useEffect, useState } from "react";
import type { FitLevel } from "./config";

export async function api<T = unknown>(path: string, method: "GET" | "POST" = "GET", body?: unknown): Promise<{ ok: boolean; status: number; data: T & { message?: string; error?: string } }> {
  try {
    const res = await fetch(path, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
    const data = (await res.json().catch(() => ({}))) as T & { message?: string; error?: string };
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: { message: "אין חיבור לשרת. נסו שוב." } as T & { message?: string } };
  }
}

export interface MeInfo {
  window: { min: number; max: number };
  profile: { displayName: string; area: string; level: FitLevel; availability: string[]; age: number; minor: boolean; eligible: boolean; guardianConsent: boolean; verification: string } | null;
  groups: { id: string; name: string }[];
}

/** Loads the signed-in user's Combat Fitness status. `unauth` is true when there is no PIVOT account session. */
export function useFitnessMe() {
  const [state, setState] = useState<{ loading: boolean; unauth: boolean; me: MeInfo | null }>({ loading: true, unauth: false, me: null });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let on = true;
    void api<MeInfo>("/api/fitness/me").then((r) => { if (on) setState({ loading: false, unauth: r.status === 401, me: r.ok ? r.data : null }); });
    return () => { on = false; };
  }, [tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}
