import { DAYS, LEVELS, type FitLevel } from "./config";

// ---------- Israel time helpers (the server runs in UTC, users are in Israel) ----------

const TZ = "Asia/Jerusalem";
export interface IsraelNow { date: string; minutes: number; day: number }

export function israelNow(now = new Date()): IsraelNow {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const g = (t: string) => parts.find((p) => p.type === t)!.value;
  const date = `${g("year")}-${g("month")}-${g("day")}`;
  return { date, minutes: +g("hour") * 60 + +g("minute"), day: dayOfDate(date) };
}

/** 0 = Sunday … 6 = Saturday for a YYYY-MM-DD string (calendar math, no time zone). */
export function dayOfDate(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}
export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}
const toMinutes = (t: string) => +t.slice(0, 2) * 60 + +t.slice(3, 5);

export interface Occurrence { date: string; slot: string; time: string }

/** The next training date for each chosen slot, soonest first. A session that started over 2 hours ago is past. */
export function upcomingSessions(slots: string[], now = new Date()): Occurrence[] {
  const n = israelNow(now);
  const out: Occurrence[] = [];
  for (const slot of slots) {
    const [d, time] = slot.split("-");
    for (let i = 0; i < 8; i++) {
      const date = addDays(n.date, i);
      if (dayOfDate(date) !== +d) continue;
      if (i === 0 && toMinutes(time) + 120 < n.minutes) continue;
      out.push({ date, slot, time });
      break;
    }
  }
  return out.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}

/** How many sessions of the chosen slots took place from `since` (YYYY-MM-DD) up to but not including `date`. */
export function sessionsBefore(slots: string[], since: string, date: string): number {
  let count = 0;
  for (let d = since; d < date; d = addDays(d, 1)) {
    if (slots.some((s) => +s.split("-")[0] === dayOfDate(d))) count++;
  }
  return count;
}

export const dateLabel = (date: string) => {
  const [y, m, d] = date.split("-");
  return `יום ${DAYS[dayOfDate(date)]}, ${+d}.${+m}.${y}`;
};

// ---------- Availability ----------

/** Slots ranked by how many members can attend. Only slots with at least one member. */
export function bestSlots(availabilities: string[][], top = 3): { slot: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const a of availabilities) for (const s of new Set(a)) counts.set(s, (counts.get(s) ?? 0) + 1);
  return [...counts.entries()]
    .map(([slot, count]) => ({ slot, count }))
    .sort((a, b) => b.count - a.count || a.slot.localeCompare(b.slot, undefined, { numeric: true }))
    .slice(0, top);
}

// ---------- Matching ----------

export interface MatchProfile { age: number; area: string; level: FitLevel; availability: string[] }
export interface MatchGroup { minAge: number; maxAge: number; area: string; level: FitLevel; chosenSlots: string[]; memberAvailability: string[][] }
export interface MatchResult { eligible: boolean; score: number; reasons: string[] }

/** 0–100 fit between a student and a group. Age outside the group's range makes the student ineligible. */
export function matchGroup(p: MatchProfile, g: MatchGroup): MatchResult {
  if (p.age < g.minAge || p.age > g.maxAge) return { eligible: false, score: 0, reasons: ["הגיל מחוץ לטווח הקבוצה"] };
  const reasons: string[] = ["הגיל מתאים לטווח הקבוצה"];
  let score = 20;
  if (p.area === g.area) { score += 30; reasons.push("באותו אזור"); }
  const gap = Math.abs(LEVELS.indexOf(p.level) - LEVELS.indexOf(g.level));
  if (gap === 0) { score += 25; reasons.push("אותה רמת אימון"); } else if (gap === 1) { score += 10; reasons.push("רמה קרובה"); }
  const mine = new Set(p.availability);
  const targets = g.chosenSlots.length ? g.chosenSlots : bestSlots(g.memberAvailability, 3).map((x) => x.slot);
  if (targets.length) {
    const hit = targets.filter((s) => mine.has(s)).length;
    if (hit > 0) { score += Math.round((hit / targets.length) * 25); reasons.push(g.chosenSlots.length ? "פנוי/ה בזמני האימון" : "יש זמנים משותפים"); }
  }
  return { eligible: true, score: Math.min(100, score), reasons };
}
