import { describe, expect, it } from "vitest";
import { ROLES } from "@/lib/data/roles";
import type { Phase, Quest } from "@/lib/types";
import { BANK } from "./bank";
import { buildCuratedLevel } from "./curated";
import { emptyQuest, planFor } from "./quest";

describe("curated bank", () => {
  it("has 3 questions with 4 distinct options for every skill and level", () => {
    for (const [skill, levels] of Object.entries(BANK)) {
      const expected = skill === "teamwork" ? [1, 2, 3] : [1, 2, 3, 4, 5];
      expect(Object.keys(levels).map(Number)).toEqual(expected);
      for (const l of expected) {
        const qs = levels[l]!;
        expect(qs, `${skill} L${l}`).toHaveLength(3);
        for (const [text, correct, wrong, expl] of qs) {
          expect(text.length).toBeGreaterThan(5);
          expect(expl.length).toBeGreaterThan(5);
          expect(new Set([correct, ...wrong]).size, `${skill} L${l}: ${text}`).toBe(4);
        }
      }
    }
  });
});

describe("buildCuratedLevel", () => {
  const phases: Phase[] = ["tzav", "meah", "enlist"];
  /** Builds a whole journey for a role, finishing each level so the next one sees what was used. */
  function fullJourney(roleIdx: number): Quest {
    const role = ROLES[roleIdx];
    let quest = emptyQuest(role.id);
    for (const phase of phases) {
      for (let i = 1; i <= planFor(quest, phase).length; i++) {
        const lvl = buildCuratedLevel(role, phase, i, quest)!;
        expect(lvl, `${role.id} ${phase} ${i}`).not.toBeNull();
        quest = { ...quest, levels: [...quest.levels, lvl] };
      }
    }
    return quest;
  }

  it("builds valid levels for every phase and role, with unique global level numbers", () => {
    for (let r = 0; r < ROLES.length; r++) {
      const quest = fullJourney(r);
      expect(quest.levels).toHaveLength(11);
      expect(new Set(quest.levels.map((l) => l.level)).size).toBe(11);
      for (const l of quest.levels) {
        expect(l.source).toBe("curated");
        expect(l.missions).toHaveLength(3);
        expect(l.missions.filter((m) => m.kind === "quiz")).toHaveLength(2);
        for (const m of l.missions) {
          if (m.kind === "quiz") {
            expect(m.questions).toHaveLength(3);
            for (const q of m.questions!) expect(q.options[q.correctIndex]).toBeTruthy();
          } else expect(m.prompt!.length).toBeGreaterThan(20);
        }
      }
    }
  });
  it("never repeats a question inside one journey", () => {
    for (let r = 0; r < ROLES.length; r++) {
      const texts = fullJourney(r).levels.flatMap((l) => l.missions.flatMap((m) => (m.questions ?? []).map((q) => q.text)));
      expect(new Set(texts).size, ROLES[r].id).toBe(texts.length);
    }
  });
  it("uses the phase's own plan titles", () => {
    const l = buildCuratedLevel(ROLES[0], "meah", 1)!;
    expect(l.phase).toBe("meah");
    expect(l.title).toBe(planFor(undefined, "meah")[0].title);
  });
  it("is deterministic for the same input", () => {
    const f = () => buildCuratedLevel(ROLES[0], "tzav", 2)!.missions[0].questions!.map((q) => q.options.join("|"));
    expect(f()).toEqual(f());
  });
  it("returns null outside the plan", () => {
    expect(buildCuratedLevel(ROLES[0], "meah", 9)).toBeNull();
    expect(buildCuratedLevel(ROLES[0], "tzav", 0)).toBeNull();
  });
});
