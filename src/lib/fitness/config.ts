/**
 * Rules and constants of PIVOT Combat Fitness. Assumptions (documented in docs/PIVOT.md):
 * the platform's age window is configured here, not taken from any official source.
 */
export const FITNESS_MIN_AGE = 15;
export const FITNESS_MAX_AGE = 19;
export const ADULT_AGE = 18;
/** Grades that get the invitation (exact age is checked at registration). */
export const INVITE_GRADES = ["10", "11", "12"] as const;

export const REGIONS = ["צפון", "חיפה והקריות", "השרון", "גוש דן", "ירושלים והסביבה", "שפלה", "דרום", "באר שבע והנגב"] as const;
export type Region = (typeof REGIONS)[number];

export const LEVELS = ["beginner", "intermediate", "advanced"] as const;
export type FitLevel = (typeof LEVELS)[number];
export const LEVEL_LABEL: Record<FitLevel, string> = { beginner: "מתחילים", intermediate: "בינוני", advanced: "מתקדמים" };
export const LEVEL_HINT: Record<FitLevel, string> = {
  beginner: "אין ניסיון קבוע באימונים, או חזרה אחרי הפסקה ארוכה",
  intermediate: "מתאמנים באופן קבוע פעמיים בשבוע או יותר",
  advanced: "מתאמנים באופן קבוע ומרגישים בטוחים בתרגילים בסיסיים",
};

export const DAYS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"] as const;
export const SLOT_TIMES = ["06:30", "16:00", "17:00", "18:00", "19:00", "20:00"] as const;

export const MAX_CHOSEN_SLOTS = 3;
/** A slot is "d-HH:MM", d = 0 (Sunday) … 6 (Saturday). */
export const slotId = (day: number, time: string) => `${day}-${time}`;
export const ALL_SLOTS: string[] = DAYS.flatMap((_, d) => SLOT_TIMES.map((t) => slotId(d, t)));
export const isSlot = (v: unknown): v is string => typeof v === "string" && ALL_SLOTS.includes(v);
export const slotLabel = (slot: string) => {
  const [d, t] = slot.split("-");
  return `יום ${DAYS[+d]} · ${t}`;
};

export const isLevel = (v: unknown): v is FitLevel => typeof v === "string" && (LEVELS as readonly string[]).includes(v);
export const isRegion = (v: unknown): v is Region => typeof v === "string" && (REGIONS as readonly string[]).includes(v);

/** Age in whole years from birth year + month (conservative: the birthday is taken as the end of the month). */
export function ageFrom(year: number, month: number, now = new Date()): number {
  let age = now.getFullYear() - year;
  if (now.getMonth() + 1 <= month) age -= 1;
  return age;
}
export const ageEligible = (age: number) => age >= FITNESS_MIN_AGE && age <= FITNESS_MAX_AGE;
export const isMinor = (age: number) => age < ADULT_AGE;
