/**
 * Data-access layer. The app talks only to `PivotRepository`; the demo uses
 * a browser-local implementation (no server, no account). A Supabase-backed
 * implementation can replace it later without touching UI code (PRD §10).
 */
import type { AppState } from "@/lib/types";

export interface PivotRepository {
  load(): AppState;
  save(state: AppState): void;
  clear(): void;
}

export const STORAGE_KEY = "pivot:v1";

export const EMPTY_STATE: AppState = {
  version: 1,
  user: null,
  draft: null,
  recommendations: [],
  targetRoleId: null,
  roadmaps: {},
};

export function isValidState(x: unknown): x is AppState {
  if (!x || typeof x !== "object") return false;
  const s = x as Partial<AppState>;
  return (
    s.version === 1 &&
    Array.isArray(s.recommendations) &&
    typeof s.roadmaps === "object" &&
    s.roadmaps !== null &&
    (s.user === null || (typeof s.user === "object" && typeof s.user?.id === "string"))
  );
}

export class LocalStorageRepository implements PivotRepository {
  load(): AppState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return EMPTY_STATE;
      const parsed: unknown = JSON.parse(raw);
      return isValidState(parsed) ? { ...EMPTY_STATE, ...parsed } : EMPTY_STATE;
    } catch {
      return EMPTY_STATE;
    }
  }
  save(state: AppState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full or disabled (e.g. private mode) — app keeps working in memory.
    }
  }
  clear(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }
}
