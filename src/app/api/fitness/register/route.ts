import { json, readJson } from "@/lib/ai/guard";
import { FITNESS_MAX_AGE, FITNESS_MIN_AGE, ageEligible, ageFrom, isLevel, isMinor, isRegion, isSlot } from "@/lib/fitness/config";
import { requireUser, text } from "@/lib/server/fitness-api";
import { saveProfile } from "@/lib/server/fitness";

/**
 * Registration for Combat Fitness. No ID number, phone or address is accepted or stored.
 * Age is checked against the platform window; minors must confirm guardian consent.
 * Verification is a labelled DEMO: the age is self-declared and not checked against any registry.
 */
export async function POST(req: Request) {
  const u = await requireUser(req, true);
  if (u instanceof Response) return u;
  const b = await readJson(req, 4_000);
  if (!b) return json(400, { error: "invalid" });
  const name = text(b.displayName, 2, 30);
  const year = typeof b.birthYear === "number" ? b.birthYear : NaN;
  const month = typeof b.birthMonth === "number" ? b.birthMonth : NaN;
  const nowY = new Date().getFullYear();
  if (!name) return json(400, { error: "name", message: "שם התצוגה צריך להכיל 2–30 תווים." });
  if (!Number.isInteger(year) || !Number.isInteger(month) || year < nowY - 40 || year > nowY || month < 1 || month > 12) return json(400, { error: "birth", message: "יש להזין שנת ולידה וחודש תקינים." });
  if (!isRegion(b.area)) return json(400, { error: "area", message: "יש לבחור אזור כללי." });
  if (!isLevel(b.level)) return json(400, { error: "level", message: "יש לבחור רמת אימון." });
  const availability = Array.isArray(b.availability) ? [...new Set(b.availability.filter(isSlot))] : [];
  if (availability.length === 0) return json(400, { error: "availability", message: "יש לסמן לפחות זמן אחד שבו אפשר להתאמן." });
  const age = ageFrom(year, month);
  if (!ageEligible(age)) return json(403, { error: "age", message: `הקבוצות מיועדות לגילאי ${FITNESS_MIN_AGE}–${FITNESS_MAX_AGE}.` });
  const consent = b.guardianConsent === true;
  if (isMinor(age) && !consent) return json(400, { error: "consent", message: "מתחת לגיל 18 נדרש אישור של הורה או אפוטרופוס." });
  await saveProfile(u.id, { display_name: name, birth_year: year, birth_month: month, area: b.area, level: b.level, availability, guardian_consent: consent || !isMinor(age), verification: "demo_unverified" });
  return json(200, { ok: true });
}
