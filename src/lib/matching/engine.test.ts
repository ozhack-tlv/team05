import { describe, expect, it } from "vitest";
import { ROLES, getRole } from "@/lib/data/roles";
import { emptyProfile } from "@/lib/storage/store";
import { bandFor, matchRole, rankRoles, similarRoles, topRecommendations } from "./engine";
import type { ProfileData } from "@/lib/types";

const techProfile = (): ProfileData => ({
  ...emptyProfile(),
  grade: "11",
  subjects: ["cs", "math"],
  mathLevel: "5",
  englishLevel: "5",
  interests: ["programming", "cyber"],
  servicePrefs: ["tech_office"],
  skills: { logical: 5, technical: 5, problem_solving: 5, analytical: 4 },
});

describe("matching engine", () => {
  it("rounds scores to multiples of 5 within 0-100", () => {
    for (const r of ROLES) {
      const m = matchRole(techProfile(), r);
      expect(m.match_score % 5).toBe(0);
      expect(m.match_score).toBeGreaterThanOrEqual(0);
      expect(m.match_score).toBeLessThanOrEqual(100);
    }
  });

  it("ranks a tech role above a medical role for a tech profile", () => {
    const dev = matchRole(techProfile(), getRole("software-developer")!);
    const medic = matchRole(techProfile(), getRole("combat-medic")!);
    expect(dev.match_score).toBeGreaterThan(medic.match_score);
  });

  it("excludes factors without data and reports lower completeness", () => {
    const sparse: ProfileData = { ...emptyProfile(), interests: ["medicine"] };
    const m = matchRole(sparse, getRole("clinic-medic")!);
    const nulls = m.factors.filter((f) => f.score === null).map((f) => f.key);
    expect(nulls).toContain("skills");
    expect(nulls).toContain("preferences");
    expect(m.dataCompleteness).toBeLessThan(0.5);
  });

  it("scores 0 for an empty profile without crashing", () => {
    const m = matchRole(emptyProfile(), ROLES[0]);
    expect(m.match_score).toBe(0);
    expect(m.dataCompleteness).toBe(0);
  });

  it("returns 3-5 recommendations sorted by match", () => {
    const top = topRecommendations(techProfile(), ROLES);
    expect(top.length).toBeGreaterThanOrEqual(3);
    expect(top.length).toBeLessThanOrEqual(5);
    expect(top[0].rawScore).toBeGreaterThanOrEqual(top[1].rawScore);
  });

  it("assigns bands at the documented thresholds", () => {
    expect(bandFor(70)).toBe("high");
    expect(bandFor(65)).toBe("medium");
    expect(bandFor(50)).toBe("medium");
    expect(bandFor(45)).toBe("partial");
  });

  it("ranks every role exactly once", () => {
    const ranked = rankRoles(techProfile(), ROLES);
    expect(new Set(ranked.map((m) => m.role_id)).size).toBe(ROLES.length);
  });

  it("finds similar roles excluding the role itself", () => {
    const sim = similarRoles(getRole("cyber-defense")!, ROLES);
    expect(sim).toHaveLength(3);
    expect(sim.some((r) => r.id === "cyber-defense")).toBe(false);
  });
});

describe("roles data integrity", () => {
  it("never presents unverified data as verified", () => {
    for (const r of ROLES) {
      expect(r.verification_status).toBe("sample");
      expect(r.eligibility_information).toEqual({ status: "unverified", items: [], checkedAt: null });
      expect(r.selection_process).toEqual({ status: "unverified", items: [], checkedAt: null });
      expect(r.last_verified_at).toBeNull();
    }
  });

  it("has unique ids", () => {
    expect(new Set(ROLES.map((r) => r.id)).size).toBe(ROLES.length);
  });
});
