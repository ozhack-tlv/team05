import { describe, expect, it } from "vitest";
import { ROLES } from "@/lib/data/roles";
import { BANK } from "./bank";
import { buildCuratedLevel } from "./curated";
import { MAX_LEVEL } from "./quest";

describe("curated bank", () => {
  it("has 3 questions with 4 distinct options for every skill and level", () => {
    for (const [skill, levels] of Object.entries(BANK)) {
      for (let l = 1; l <= MAX_LEVEL; l++) {
        const qs = levels[l];
        expect(qs, `${skill} L${l}`).toHaveLength(3);
        for (const [text, correct, wrong, expl] of qs) {
          expect(text.length).toBeGreaterThan(5);
          expect(expl.length).toBeGreaterThan(5);
          const all = [correct, ...wrong];
          expect(new Set(all).size, `${skill} L${l}: ${text}`).toBe(4);
        }
      }
    }
  });
  it("builds valid levels for every role and level, with the right answer present", () => {
    for (const role of ROLES) {
      for (let l = 1; l <= MAX_LEVEL; l++) {
        const lvl = buildCuratedLevel(role, l)!;
        expect(lvl.source).toBe("curated");
        expect(lvl.missions).toHaveLength(3);
        expect(lvl.missions.filter((m) => m.kind === "quiz")).toHaveLength(2);
        expect(lvl.missions[0].title).not.toBe(lvl.missions[1].title);
        for (const m of lvl.missions) {
          if (m.kind === "quiz") for (const q of m.questions!) expect(q.correctIndex).toBeGreaterThanOrEqual(0);
          else expect(m.prompt!.length).toBeGreaterThan(20);
        }
      }
    }
  });
  it("is deterministic for the same role and level (same option order)", () => {
    const r = ROLES[0];
    const a = buildCuratedLevel(r, 2)!.missions[0].questions!.map((q) => q.options.join("|"));
    const b = buildCuratedLevel(r, 2)!.missions[0].questions!.map((q) => q.options.join("|"));
    expect(a).toEqual(b);
  });
  it("returns null for an unknown level", () => expect(buildCuratedLevel(ROLES[0], 9)).toBeNull());
});
