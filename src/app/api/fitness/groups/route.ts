import { json, readJson } from "@/lib/ai/guard";
import { FITNESS_MAX_AGE, FITNESS_MIN_AGE, isLevel, isMinor, isRegion } from "@/lib/fitness/config";
import { tooMany } from "@/lib/server/auth";
import { requireUser, text } from "@/lib/server/fitness-api";
import { createGroup, getProfile, listGroups } from "@/lib/server/fitness";

export async function GET(req: Request) {
  const u = await requireUser(req, false);
  if (u instanceof Response) return u;
  const profile = await getProfile(u.id);
  return json(200, { groups: await listGroups(u.id, profile), registered: !!profile });
}

export async function POST(req: Request) {
  const u = await requireUser(req, true);
  if (u instanceof Response) return u;
  const p = await getProfile(u.id);
  if (!p) return json(403, { error: "not_registered", message: "קודם צריך להשלים הרשמה." });
  if (isMinor(p.age) && !p.guardian_consent) return json(403, { error: "consent", message: "נדרש אישור הורה או אפוטרופוס." });
  if (tooMany(`fit-create:${u.id}`, 5, 3_600_000)) return json(429, { error: "rate_limited", message: "יותר מדי קבוצות חדשות. נסו שוב מאוחר יותר." });
  const b = await readJson(req, 4_000);
  if (!b) return json(400, { error: "invalid" });
  const name = text(b.name, 3, 40);
  const description = b.description === undefined || b.description === "" ? "" : text(b.description, 0, 300);
  const minAge = typeof b.minAge === "number" ? b.minAge : NaN;
  const maxAge = typeof b.maxAge === "number" ? b.maxAge : NaN;
  if (!name) return json(400, { error: "name", message: "שם הקבוצה צריך להכיל 3–40 תווים." });
  if (description === null) return json(400, { error: "description", message: "התיאור ארוך מדי (עד 300 תווים)." });
  if (!isRegion(b.area) || !isLevel(b.level)) return json(400, { error: "invalid", message: "יש לבחור אזור ורמה." });
  if (!Number.isInteger(minAge) || !Number.isInteger(maxAge) || minAge < FITNESS_MIN_AGE || maxAge > FITNESS_MAX_AGE || minAge > maxAge) return json(400, { error: "ages", message: `טווח הגילאים חייב להיות בין ${FITNESS_MIN_AGE} ל-${FITNESS_MAX_AGE}.` });
  if (p.age < minAge || p.age > maxAge) return json(400, { error: "ages", message: "גילך חייב להיות בתוך טווח הגילאים של הקבוצה." });
  if (maxAge - minAge > 3) return json(400, { error: "ages", message: "טווח הגילאים בקבוצה יכול להיות רחב עד שלוש שנים." });
  const id = await createGroup(u.id, p, { name, area: b.area, level: b.level, minAge, maxAge, description });
  return json(200, { id });
}
