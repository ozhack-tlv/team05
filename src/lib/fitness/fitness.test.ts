import { describe, expect, it } from "vitest";
import { ageEligible, ageFrom, isMinor, isSlot, slotLabel } from "./config";
import { PLANS, sessionFor } from "./plans";
import { addDays, bestSlots, dayOfDate, israelNow, matchGroup, sessionsBefore, upcomingSessions } from "./schedule";

describe("config", () => {
  it("computes age from birth year and month conservatively", () => {
    expect(ageFrom(2009, 6, new Date(2026, 11, 17))).toBe(17);
    expect(ageFrom(2009, 12, new Date(2026, 11, 17))).toBe(16); // birthday this month: not yet counted
  });
  it("applies the configured age window and minor rule", () => {
    expect(ageEligible(14)).toBe(false);
    expect(ageEligible(15)).toBe(true);
    expect(ageEligible(19)).toBe(true);
    expect(ageEligible(20)).toBe(false);
    expect(isMinor(17)).toBe(true);
    expect(isMinor(18)).toBe(false);
  });
  it("validates slots", () => {
    expect(isSlot("0-17:00")).toBe(true);
    expect(isSlot("7-17:00")).toBe(false);
    expect(isSlot("0-17:15")).toBe(false);
    expect(slotLabel("2-18:00")).toBe("יום שלישי · 18:00");
  });
});

describe("schedule", () => {
  it("knows the weekday of a date", () => {
    expect(dayOfDate("2026-12-20")).toBe(0); // Sunday
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
  });
  it("uses Israel time", () => {
    expect(israelNow(new Date("2026-12-17T22:30:00Z")).date).toBe("2026-12-18"); // already past midnight in Israel
  });
  it("finds the next session of each slot", () => {
    const now = new Date("2026-12-17T08:00:00Z"); // Thursday 10:00 Israel
    const s = upcomingSessions(["0-17:00", "4-17:30".replace("17:30", "17:00")], now);
    expect(s[0]).toMatchObject({ date: "2026-12-17", slot: "4-17:00" });
    expect(s[1]).toMatchObject({ date: "2026-12-20", slot: "0-17:00" });
  });
  it("skips a session that started more than 2 hours ago", () => {
    const now = new Date("2026-12-17T17:30:00Z"); // Thursday 19:30 Israel
    expect(upcomingSessions(["4-16:00"], now)[0].date).toBe("2026-12-24");
  });
  it("counts sessions since the time was locked", () => {
    expect(sessionsBefore(["0-17:00"], "2026-12-01", "2026-12-20")).toBe(2); // Sundays Dec 6 and 13 (Dec 20 itself is not before)
  });
  it("ranks the best slots by how many can attend", () => {
    const r = bestSlots([["0-17:00", "1-18:00"], ["0-17:00"], ["1-18:00", "0-17:00"]]);
    expect(r[0]).toEqual({ slot: "0-17:00", count: 3 });
    expect(r[1]).toEqual({ slot: "1-18:00", count: 2 });
  });
});

describe("matchGroup", () => {
  const group = { minAge: 16, maxAge: 18, area: "גוש דן", level: "beginner" as const, chosenSlots: ["0-17:00"], memberAvailability: [] };
  it("rejects an age outside the range", () => {
    expect(matchGroup({ age: 15, area: "גוש דן", level: "beginner", availability: ["0-17:00"] }, group).eligible).toBe(false);
  });
  it("scores a perfect fit at 100", () => {
    expect(matchGroup({ age: 17, area: "גוש דן", level: "beginner", availability: ["0-17:00"] }, group).score).toBe(100);
  });
  it("scores lower for another area, a different level and no shared time", () => {
    const m = matchGroup({ age: 17, area: "דרום", level: "advanced", availability: [] }, group);
    expect(m.eligible).toBe(true);
    expect(m.score).toBe(20);
  });
});

describe("training plans", () => {
  it("has three sessions per level with warm-up, main and cool-down", () => {
    for (const lvl of ["beginner", "intermediate", "advanced"] as const) {
      expect(PLANS[lvl]).toHaveLength(3);
      for (const s of PLANS[lvl]) {
        expect(s.warmup.items.length).toBeGreaterThan(0);
        expect(s.main.items.length).toBeGreaterThan(0);
        expect(s.cooldown.items.length).toBeGreaterThan(0);
      }
    }
  });
  it("rotates sessions, adds volume from week 3 and lightens week 4", () => {
    const sets = (n: number) => sessionFor("beginner", n).main.items.find((e) => e.sets)!.sets!;
    expect(sessionFor("beginner", 4).week).toBe(2);
    expect(sessionFor("beginner", 4).title).toBe(PLANS.beginner[0].title);
    expect(sets(7)).toBeGreaterThan(sets(1)); // week 3 vs week 1 (same session)
    expect(sets(10)).toBeLessThan(sets(1)); // week 4 recovery
    expect(sessionFor("beginner", 10).recovery).toBe(true);
  });
  it("reports a positive total duration", () => {
    expect(sessionFor("advanced", 1).minutes).toBeGreaterThan(30);
  });
});
