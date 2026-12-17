import { LABELS } from "@/lib/data/taxonomy";
import type { ProfileData, SkillId } from "@/lib/types";

/** Anonymous profile summary for the AI provider — never includes the display name. */
export function profileSummary(p: ProfileData): string {
  const skills = (Object.entries(p.skills) as [SkillId, number][]).map(([k, v]) => `${LABELS.skill[k]}: ${v}/5`);
  return [
    p.grade && `כיתה: ${LABELS.grade[p.grade]}`,
    p.subjects.length && `מגמות: ${p.subjects.map((s) => LABELS.subject[s]).join(", ")}`,
    p.mathLevel && `מתמטיקה: ${LABELS.math[p.mathLevel]}`,
    p.englishLevel && `אנגלית: ${LABELS.english[p.englishLevel]}`,
    p.interests.length && `תחומי עניין: ${p.interests.map((i) => LABELS.interest[i]).join(", ")}`,
    skills.length && `מיומנויות (הערכה עצמית): ${skills.join(", ")}`,
    p.servicePrefs.length && `העדפות שירות: ${p.servicePrefs.map((x) => LABELS.pref[x]).join(", ")}`,
    p.experience.length && `ניסיון: ${p.experience.map((x) => LABELS.experience[x]).join(", ")}`,
  ]
    .filter(Boolean)
    .join("\n")
    .slice(0, 1400);
}
