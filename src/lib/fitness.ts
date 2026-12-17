import { INVITE_GRADES } from "@/lib/fitness/config";
import { getRole } from "@/lib/data/roles";
import type { AppState } from "@/lib/types";

/**
 * Does the student show interest in combat roles? True when their target role is a combat role,
 * they prefer field work, or one of their top recommendations is a combat role.
 */
export function hasCombatInterest(s: Pick<AppState, "user" | "targetRoleId" | "recommendations">): boolean {
  const target = s.targetRoleId ? getRole(s.targetRoleId) : undefined;
  if (target?.category === "combat") return true;
  if (s.user?.profile_data.servicePrefs.includes("field")) return true;
  return s.recommendations.slice(0, 3).some((r) => getRole(r.role_id)?.category === "combat");
}

/** The Combat Fitness invitation: combat interest AND a grade in the platform's invited window. */
export function shouldInviteToFitness(s: Pick<AppState, "user" | "targetRoleId" | "recommendations">): boolean {
  const g = s.user?.grade;
  return !!g && (INVITE_GRADES as readonly string[]).includes(g) && hasCombatInterest(s);
}
