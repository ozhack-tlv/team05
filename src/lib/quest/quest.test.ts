import { describe, expect, it } from "vitest";
import type { Quest, QuestLevel } from "@/lib/types";
import { emptyQuest, isLevelDone, nextLevelToGenerate, parseGeneratedLevel, questStats, quizScore } from "./quest";

const q = (correct = 1) => ({ text: "שאלה לדוגמה?", options: ["א", "ב", "ג"], correctIndex: correct, explanation: "הסבר קצר לתשובה." });
const quiz = { kind: "quiz", title: "חידון", goal: "מטרה של המשימה", intro: "הקדמה קצרה למשימה.", minutes: 10, skill: "logical", questions: [q(), q(0), q(2)] };
const open = { kind: "open", title: "כתיבה", goal: "מטרה של המשימה", intro: "הקדמה קצרה למשימה.", minutes: 15, skill: null, prompt: "תארו במילים שלכם מה מעניין אתכם בתפקיד." };
const good = { missions: [quiz, quiz, open] };

describe("parseGeneratedLevel", () => {
  it("accepts a well-formed level and assigns ids and the fixed arc title", () => {
    const l = parseGeneratedLevel(good, 1)!;
    expect(l.level).toBe(1);
    expect(l.title).toBe("מכירים את התפקיד");
    expect(l.missions).toHaveLength(3);
    expect(new Set(l.missions.map((m) => m.id)).size).toBe(3);
    expect(l.missions.every((m) => m.status === "todo")).toBe(true);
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
  ])("rejects %s", (_n, raw) => expect(parseGeneratedLevel(raw, 1)).toBeNull());
  it("rejects an unknown level number", () => expect(parseGeneratedLevel(good, 9)).toBeNull());
  it("drops an unknown skill instead of failing", () => {
    const l = parseGeneratedLevel({ missions: [{ ...quiz, skill: "magic" }, quiz, open] }, 2)!;
    expect(l.missions[0].skill).toBeNull();
  });
});

describe("scoring and progression", () => {
  it("scores quizzes", () => {
    const qs = parseGeneratedLevel(good, 1)!.missions[0].questions!;
    expect(quizScore(qs, [1, 0, 2])).toBe(100);
    expect(quizScore(qs, [1, 1, 1])).toBe(33);
  });
  const levelWith = (level: number, done: boolean): QuestLevel => {
    const l = parseGeneratedLevel(good, level)!;
    return { ...l, missions: l.missions.map((m) => ({ ...m, status: done ? "done" : "todo" })) };
  };
  const quest = (levels: QuestLevel[]): Quest => ({ ...emptyQuest("r"), levels });
  it("starts at level 1 and unlocks the next level only when the last is finished", () => {
    expect(nextLevelToGenerate(undefined)).toBe(1);
    expect(nextLevelToGenerate(quest([]))).toBe(1);
    expect(nextLevelToGenerate(quest([levelWith(1, false)]))).toBeNull();
    expect(nextLevelToGenerate(quest([levelWith(1, true)]))).toBe(2);
    expect(isLevelDone(levelWith(1, true))).toBe(true);
  });
  it("stops after the final level", () => {
    const all = [1, 2, 3, 4, 5].map((n) => levelWith(n, true));
    expect(nextLevelToGenerate(quest(all))).toBeNull();
    expect(questStats(quest(all)).allDone).toBe(true);
  });
  it("computes xp that grows with level", () => {
    const s = questStats(quest([levelWith(1, true), levelWith(2, true)]));
    expect(s.xp).toBe(3 * 10 + 3 * 20);
    expect(s.currentLevel).toBe(3);
  });
});
