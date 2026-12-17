import { json } from "@/lib/ai/guard";
import { ageEligible, isMinor, FITNESS_MAX_AGE, FITNESS_MIN_AGE } from "@/lib/fitness/config";
import { requireUser } from "@/lib/server/fitness-api";
import { getProfile } from "@/lib/server/fitness";
import { sql } from "@/lib/db";

export async function GET(req: Request) {
  const u = await requireUser(req, false);
  if (u instanceof Response) return u;
  const p = await getProfile(u.id);
  const groups = (await sql`select g.id, g.name from fitness_members m join fitness_groups g on g.id = m.group_id where m.user_id = ${u.id} and m.status = 'active'`) as { id: string; name: string }[];
  return json(200, {
    window: { min: FITNESS_MIN_AGE, max: FITNESS_MAX_AGE },
    profile: p ? { displayName: p.display_name, area: p.area, level: p.level, availability: p.availability, age: p.age, minor: isMinor(p.age), eligible: ageEligible(p.age), guardianConsent: p.guardian_consent, verification: p.verification } : null,
    groups,
  });
}
