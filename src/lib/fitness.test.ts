import { describe, expect, it } from "vitest";
import { ROLES } from "@/lib/data/roles";
import { hasCombatInterest } from "./fitness";
import type { AppState } from "./types";

const base = { user: null, targetRoleId: null, recommendations: [] } as Pick<AppState, "user" | "targetRoleId" | "recommendations">;
const user = (prefs: string[]) => ({ id: "u", profile_data: { servicePrefs: prefs } }) as unknown as AppState["user"];
const combat = ROLES.find((r) => r.category === "combat")!;
const tech = ROLES.find((r) => r.category === "tech")!;

describe("hasCombatInterest", () => {
  it("is false with no signals", () => expect(hasCombatInterest(base)).toBe(false));
  it("is true when the target role is a combat role", () => expect(hasCombatInterest({ ...base, targetRoleId: combat.id })).toBe(true));
  it("is false for a non-combat target", () => expect(hasCombatInterest({ ...base, targetRoleId: tech.id })).toBe(false));
  it("is true when the student prefers field work", () => expect(hasCombatInterest({ ...base, user: user(["field"]) })).toBe(true));
  it("is true when a top recommendation is a combat role", () =>
    expect(hasCombatInterest({ ...base, recommendations: [{ role_id: combat.id }] as unknown as AppState["recommendations"] })).toBe(true));
});
