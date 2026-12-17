import { describe, expect, it } from "vitest";
import type { Phase, Quest, QuestLevel } from "@/lib/types";
import {
  DEFAULT_PLAN, daysUntil, emptyQuest, isLevelDone, nextIndexToGenerate, nextLevelNumber, parseGeneratedLevel, parsePlan,
  performanceSummary, phaseGap, phaseProgress, planFor, quizScore, questStats,
} from "./quest";

const q = (correct = 1) => ({ text: "שאלה לדוגמה?", options: ["א", "ב", "ג"], correctIndex: correct, explanation: "הסבר קצר לתשובה." });
const quiz = { kind: "quiz", title: "חידון", goal: "מטרה של המשימה", intro: "הקדמה קצרה למשימה.", minutes: 10, skill: "logical", questions: [q(), q(0), q(2)] };
const open = { kind: "open", title: "כתיבה", goal: "מטרה של המשימה", intro: "הקדמה קצרה למשימה.", minutes: 15, skill: null, prompt: "תארו במילים שלכם מה מעניין אתכם בתפקיד ולמה." };
const good = { missions: [quiz, quiz, open] };
const meta = (level: number, phase: Phase = "tzav", index = level) => ({ level, phase, index, title: "כותרת", theme: "תיאור קצר של הרמה." });

describe("parseGeneratedLevel", () => {
  it("accepts a well-formed level and stamps phase, index and source", () => {
    const l = parseGeneratedLevel(good, meta(4, "meah", 2))!;
    expect(l).toMatchObject({ level: 4, phase: "meah", index: 2, source: "ai" });
    expect(l.missions).toHaveLength(3);
    expect(new Set(l.missions.map((m) => m.id)).size).toBe(3);
  });
  it.each([
    ["not an object", "x"],
    ["too few missions", { missions: [quiz, open] }],
    ["no quiz", { missions: [open, open, open] }],
    ["correctIndex out of range", { missions: [{ ...quiz, questions: [q(7), q(), q()] }, open, open] }],
    ["duplicate options", { missions: [{ ...quiz, questions: [{ ...q(), options: ["א", "א", "ב"] }, q(), q()] }, open, open] }],
    ["too few questions", { missions: [{ ...quiz, questions: [q()] }, open, open] }],
    ["open without prompt", { missions: [quiz, { ...open, prompt: "" }, open] }],
    ["unknown kind", { missions: [quiz, { ...open, kind: "video" }, open] }],
    ["absurd minutes", { missions: [{ ...quiz, minutes: 900 }, open, open] }],
  ])("rejects %s", (_n, raw) => expect(parseGeneratedLevel(raw, meta(1))).toBeNull());
  it("drops an unknown skill instead of failing", () => {
    expect(parseGeneratedLevel({ missions: [{ ...quiz, skill: "magic" }, quiz, open] }, meta(2))!.missions[0].skill).toBeNull();
  });
});

describe("parsePlan", () => {
  const item = (i: number) => ({ title: `רמה מספר ${i}`, theme: "תיאור ארוך מספיק של הרמה הזו." });
  it("accepts 3–6 distinct levels", () => {
    expect(parsePlan({ levels: [1, 2, 3].map(item) })).toHaveLength(3);
    expect(parsePlan({ levels: [1, 2, 3, 4, 5, 6].map(item) })).toHaveLength(6);
  });
  it.each([
    ["too few", { levels: [1, 2].map(item) }],
    ["too many", { levels: [1, 2, 3, 4, 5, 6, 7].map(item) }],
    ["duplicate titles", { levels: [1, 1, 2].map(item) }],
    ["short theme", { levels: [{ title: "כותרת", theme: "קצר" }, item(2), item(3)] }],
    ["not an object", null],
  ])("rejects %s", (_n, raw) => expect(parsePlan(raw)).toBeNull());
});

describe("phases and progress", () => {
  const levelWith = (level: number, phase: Phase, index: number, done: boolean): QuestLevel => {
    const l = parseGeneratedLevel(good, meta(level, phase, index))!;
    return { ...l, missions: l.missions.map((m) => ({ ...m, status: done ? "done" : "todo" })) };
  };
  const quest = (levels: QuestLevel[], extra: Partial<Quest> = {}): Quest => ({ ...emptyQuest("r"), levels, ...extra });

  it("quizScore", () => {
    const qs = parseGeneratedLevel(good, meta(1))!.missions[0].questions!;
    expect(quizScore(qs, [1, 0, 2])).toBe(100);
    expect(quizScore(qs, [1, 1, 1])).toBe(33);
  });
  it("uses the default plans (5 / 3 / 3) when there is no AI plan", () => {
    expect([planFor(undefined, "tzav"), planFor(undefined, "meah"), planFor(undefined, "enlist")].map((p) => p.length)).toEqual([5, 3, 3]);
    expect(planFor(quest([], { plans: { meah: [1, 2, 3, 4].map((i) => ({ title: `ת${i}`, theme: "x" })) } }), "meah")).toHaveLength(4);
  });
  it("unlocks levels in order inside a phase, independently of other phases", () => {
    expect(nextIndexToGenerate(undefined, "tzav")).toBe(1);
    expect(nextIndexToGenerate(undefined, "enlist")).toBe(1); // all phases are open from the start
    const a = quest([levelWith(1, "tzav", 1, false)]);
    expect(nextIndexToGenerate(a, "tzav")).toBeNull();
    expect(nextIndexToGenerate(a, "meah")).toBe(1);
    expect(nextIndexToGenerate(quest([levelWith(1, "tzav", 1, true)]), "tzav")).toBe(2);
  });
  it("stops after the last level of a phase's plan", () => {
    const all = [1, 2, 3].map((i) => levelWith(i, "meah", i, true));
    expect(nextIndexToGenerate(quest(all), "meah")).toBeNull();
    expect(phaseProgress(quest(all), "meah").done).toBe(true);
  });
  it("treats older saved levels (no phase/index) as phase tzav", () => {
    const old = { ...levelWith(1, "tzav", 1, true), phase: undefined, index: undefined } as QuestLevel;
    expect(phaseProgress(quest([old]), "tzav").levelsDone).toBe(1);
    expect(isLevelDone(old)).toBe(true);
  });
  it("numbers levels globally", () => {
    expect(nextLevelNumber(undefined)).toBe(1);
    expect(nextLevelNumber(quest([levelWith(1, "tzav", 1, true), levelWith(2, "meah", 1, false)]))).toBe(3);
  });
  it("xp grows with position in the phase and includes carried-over points", () => {
    const s = questStats(quest([levelWith(1, "tzav", 1, true), levelWith(2, "meah", 2, true)], { carriedXp: 100 }));
    expect(s.xp).toBe(3 * 10 + 3 * 20 + 100);
  });
  it("allDone only when every phase is complete", () => {
    const tzav = [1, 2, 3, 4, 5].map((i) => levelWith(i, "tzav", i, true));
    const meah = [1, 2, 3].map((i) => levelWith(10 + i, "meah", i, true));
    const enlist = [1, 2, 3].map((i) => levelWith(20 + i, "enlist", i, true));
    expect(questStats(quest([...tzav, ...meah])).allDone).toBe(false);
    expect(questStats(quest([...tzav, ...meah, ...enlist])).allDone).toBe(true);
  });
  it("performance summary mentions the previous role's results", () => {
    const prev = quest([levelWith(1, "tzav", 1, true)]);
    const withScore = { ...prev, levels: prev.levels.map((l) => ({ ...l, missions: l.missions.map((m) => ({ ...m, result: { score: 80, completed_at: "x" } })) })) };
    expect(performanceSummary(emptyQuest("r2"), withScore)).toContain("[תפקיד קודם]");
    expect(performanceSummary(undefined)).toBe("אין עדיין היסטוריה.");
  });
  it("default plans have valid, distinct titles", () => {
    for (const p of Object.values(DEFAULT_PLAN)) expect(parsePlan({ levels: p })).not.toBeNull();
  });
});

describe("dates and gaps", () => {
  const now = new Date(2026, 11, 17, 15, 0); // 17 Dec 2026, afternoon
  it("counts whole days", () => {
    expect(daysUntil("2026-12-17", now)).toBe(0);
    expect(daysUntil("2026-12-18", now)).toBe(1);
    expect(daysUntil("2026-12-10", now)).toBe(-7);
    expect(daysUntil("2027-12-17", now)).toBe(365);
  });
  it("ignores missing or malformed dates", () => {
    expect(daysUntil(undefined, now)).toBeNull();
    expect(daysUntil("17/12/2026", now)).toBeNull();
    expect(daysUntil("", now)).toBeNull();
  });
  it("reports a gap only when the date passed and the phase is unfinished", () => {
    const quest = emptyQuest("r");
    expect(phaseGap(quest, "tzav", "2026-12-10", now)).toEqual({ daysAgo: 7, levelsLeft: 5 });
    expect(phaseGap(quest, "tzav", "2026-12-20", now)).toBeNull();
    expect(phaseGap(quest, "tzav", undefined, now)).toBeNull();
  });
});
