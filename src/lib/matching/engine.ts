/**
 * Rule-based, explainable role matcher (PRD §5.2).
 *
 * Score = weighted average of factor scores, computed ONLY over factors the
 * user actually provided data for (missing data is renormalised, never guessed).
 * The result expresses profile↔role-characteristics fit only — it is not a
 * probability of admission, call-up or placement.
 */
import { LABELS } from "@/lib/data/taxonomy";
import type {
  FactorKey,
  InterestId,
  ServicePrefId,
  MatchFactor,
  MilitaryRole,
  ProfileData,
  Recommendation,
  SkillId,
} from "@/lib/types";

export const FACTOR_WEIGHTS: Record<FactorKey, number> = {
  interests: 0.35,
  skills: 0.25,
  preferences: 0.2,
  subjects: 0.15,
  experience: 0.05,
};

export const FACTOR_LABELS: Record<FactorKey, string> = {
  interests: "תחומי עניין",
  skills: "מיומנויות שדיווחת",
  preferences: "העדפות סביבת שירות",
  subjects: "מקצועות לימוד",
  experience: "ניסיון ופעילויות",
};

const list = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} ו${items[items.length - 1]}`;

function interestsFactor(p: ProfileData, r: MilitaryRole): MatchFactor {
  const known: InterestId[] = p.interests.filter((i) => i !== "other");
  if (known.length === 0) {
    return { key: "interests", label: FACTOR_LABELS.interests, score: null, weight: FACTOR_WEIGHTS.interests, detail: "לא נבחרו תחומי עניין" };
  }
  // Role interests are ordered by relevance: first counts most.
  const roleW = r.interests.map((_, i) => (i === 0 ? 1 : i === 1 ? 0.8 : 0.6));
  const total = roleW.reduce((a, b) => a + b, 0);
  let hit = 0;
  const matched: string[] = [];
  r.interests.forEach((id, i) => {
    if (known.includes(id)) {
      hit += roleW[i];
      matched.push(LABELS.interest[id]);
    }
  });
  // Coverage of the role's interests, softened so one strong overlap still counts.
  const score = matched.length === 0 ? 0 : Math.min(1, 0.35 + 0.65 * (hit / total));
  return {
    key: "interests",
    label: FACTOR_LABELS.interests,
    score,
    weight: FACTOR_WEIGHTS.interests,
    detail: matched.length ? `חפיפה בתחומים: ${list(matched)}` : "אין חפיפה ישירה לתחומי העניין שבחרת",
  };
}

function subjectsFactor(p: ProfileData, r: MilitaryRole): MatchFactor {
  const hasStudies = p.subjects.length > 0 || (p.mathLevel && p.mathLevel !== "unsure") || (p.englishLevel && p.englishLevel !== "unsure");
  if (!hasStudies) {
    return { key: "subjects", label: FACTOR_LABELS.subjects, score: null, weight: FACTOR_WEIGHTS.subjects, detail: "לא צוין רקע לימודי" };
  }
  const parts: number[] = [];
  const notes: string[] = [];
  if (r.relevant_subjects.length) {
    const matched = r.relevant_subjects.filter((s) => p.subjects.includes(s));
    parts.push(matched.length ? Math.min(1, 0.5 + 0.5 * (matched.length / Math.min(2, r.relevant_subjects.length))) : 0.15);
    if (matched.length) notes.push(`מגמות רלוונטיות: ${list(matched.map((s) => LABELS.subject[s]))}`);
  }
  if (r.mathHeavy && p.mathLevel && p.mathLevel !== "unsure") {
    parts.push(p.mathLevel === "5" ? 1 : p.mathLevel === "4" ? 0.7 : 0.4);
    notes.push(`מתמטיקה ברמת ${LABELS.math[p.mathLevel]}`);
  }
  if (r.englishHeavy && p.englishLevel && p.englishLevel !== "unsure") {
    parts.push(p.englishLevel === "5" ? 1 : p.englishLevel === "4" ? 0.7 : 0.4);
    notes.push(`אנגלית ברמת ${LABELS.english[p.englishLevel]}`);
  }
  if (parts.length === 0) {
    return { key: "subjects", label: FACTOR_LABELS.subjects, score: null, weight: FACTOR_WEIGHTS.subjects, detail: "התפקיד אינו מזוהה עם מגמה מסוימת" };
  }
  const score = parts.reduce((a, b) => a + b, 0) / parts.length;
  return {
    key: "subjects",
    label: FACTOR_LABELS.subjects,
    score,
    weight: FACTOR_WEIGHTS.subjects,
    detail: notes.length ? notes.join(" · ") : "המגמות שציינת פחות קשורות לתפקיד",
  };
}

function skillsFactor(p: ProfileData, r: MilitaryRole): MatchFactor {
  const entries = Object.entries(r.required_skills) as [SkillId, 1 | 2 | 3][];
  const rated = entries.filter(([s]) => typeof p.skills[s] === "number");
  if (rated.length === 0) {
    return { key: "skills", label: FACTOR_LABELS.skills, score: null, weight: FACTOR_WEIGHTS.skills, detail: "לא דורגו מיומנויות רלוונטיות" };
  }
  let num = 0;
  let den = 0;
  for (const [s, w] of rated) {
    num += w * (((p.skills[s] as number) - 1) / 4);
    den += w;
  }
  const coverage = rated.length / entries.length;
  const strong = rated.filter(([s, w]) => w >= 2 && (p.skills[s] as number) >= 4).map(([s]) => LABELS.skill[s]);
  const missing = entries.length - rated.length;
  return {
    key: "skills",
    label: FACTOR_LABELS.skills,
    score: num / den,
    weight: FACTOR_WEIGHTS.skills * (0.5 + 0.5 * coverage),
    detail:
      (strong.length ? `מיומנויות חזקות שחשובות לתפקיד: ${list(strong)}` : "הדירוג שלך במיומנויות המרכזיות לתפקיד בינוני–נמוך") +
      (missing ? ` · ${missing} מיומנויות רלוונטיות לא דורגו` : ""),
  };
}

function preferencesFactor(p: ProfileData, r: MilitaryRole): MatchFactor {
  if (p.servicePrefs.length === 0) {
    return { key: "preferences", label: FACTOR_LABELS.preferences, score: null, weight: FACTOR_WEIGHTS.preferences, detail: "לא נבחרו העדפות" };
  }
  const specific: ServicePrefId[] = p.servicePrefs.filter((x) => x !== "open");
  const matched = r.environments.filter((e) => specific.includes(e));
  let score = matched.length ? Math.min(1, 0.6 + 0.4 * (matched.length / r.environments.length)) : 0;
  if (p.servicePrefs.includes("open")) score = Math.max(score, 0.6);

  // Optional fitness self-assessment only nudges physically-demanding roles.
  let fitnessNote = "";
  if (p.includeFitness && p.fitness && r.physicallyDemanding) {
    score = Math.max(0, Math.min(1, score + (p.fitness - 3) * 0.05));
    fitnessNote = " · נלקחה בחשבון הערכת הכושר העצמית שלך";
  }
  return {
    key: "preferences",
    label: FACTOR_LABELS.preferences,
    score,
    weight: FACTOR_WEIGHTS.preferences,
    detail:
      (matched.length
        ? `מתאים להעדפה: ${list(matched.map((e) => LABELS.pref[e]))}`
        : p.servicePrefs.includes("open")
          ? "ציינת פתיחות למגוון אפשרויות"
          : "סביבת העבודה שונה מההעדפות שציינת") + fitnessNote,
  };
}

function experienceFactor(p: ProfileData, r: MilitaryRole): MatchFactor {
  if (p.experience.length === 0) {
    return { key: "experience", label: FACTOR_LABELS.experience, score: null, weight: FACTOR_WEIGHTS.experience, detail: "לא צוין ניסיון" };
  }
  const matched = r.experience.filter((e) => p.experience.includes(e));
  return {
    key: "experience",
    label: FACTOR_LABELS.experience,
    score: matched.length ? Math.min(1, 0.6 + 0.4 * matched.length) : 0.2,
    weight: FACTOR_WEIGHTS.experience,
    detail: matched.length ? `ניסיון רלוונטי: ${list(matched.map((e) => LABELS.experience[e]))}` : "הניסיון שציינת פחות קשור לתפקיד",
  };
}

export function bandFor(score: number): Recommendation["band"] {
  return score >= 70 ? "high" : score >= 50 ? "medium" : "partial";
}

export const BAND_LABELS: Record<Recommendation["band"], string> = {
  high: "התאמה גבוהה",
  medium: "התאמה בינונית",
  partial: "התאמה חלקית",
};

export interface MatchResult extends Omit<Recommendation, "id" | "user_id" | "created_at"> {
  rawScore: number;
}

export function matchRole(p: ProfileData, r: MilitaryRole): MatchResult {
  const factors = [
    interestsFactor(p, r),
    skillsFactor(p, r),
    preferencesFactor(p, r),
    subjectsFactor(p, r),
    experienceFactor(p, r),
  ];
  const withData = factors.filter((f) => f.score !== null);
  const wSum = withData.reduce((a, f) => a + f.weight, 0);
  const raw = wSum === 0 ? 0 : withData.reduce((a, f) => a + f.weight * (f.score as number), 0) / wSum;
  const totalW = Object.values(FACTOR_WEIGHTS).reduce((a, b) => a + b, 0);
  const dataCompleteness = Math.min(1, withData.reduce((a, f) => a + FACTOR_WEIGHTS[f.key], 0) / totalW);

  // Round to 5 — finer precision would be false accuracy for a rule-based estimate.
  const match_score = Math.round((raw * 100) / 5) * 5;

  const entries = Object.entries(r.required_skills) as [SkillId, number][];
  const strengths = entries
    .filter(([s]) => (p.skills[s] ?? 0) >= 4)
    .sort((a, b) => b[1] - a[1])
    .map(([s]) => LABELS.skill[s]);
  const toDevelop = entries
    .filter(([s, w]) => w >= 2 && (p.skills[s] === undefined || (p.skills[s] as number) <= 3))
    .sort((a, b) => b[1] - a[1])
    .map(([s]) => LABELS.skill[s]);

  const top = [...withData].sort((a, b) => b.weight * (b.score ?? 0) - a.weight * (a.score ?? 0));
  const reasons = top.filter((f) => (f.score ?? 0) >= 0.5).slice(0, 2).map((f) => f.detail);
  const explanation = reasons.length
    ? `התפקיד עלה בזכות: ${reasons.join("; ")}.`
    : "ההתאמה לתפקיד זה חלקית לפי הנתונים שמסרת — ייתכן שכדאי להכיר אותו כאפשרות נוספת.";

  return {
    role_id: r.id,
    match_score,
    rawScore: raw,
    band: bandFor(match_score),
    explanation,
    factors,
    strengths,
    toDevelop,
    dataCompleteness,
  };
}

export function rankRoles(p: ProfileData, roles: MilitaryRole[]): MatchResult[] {
  const ranked = roles.map((r) => matchRole(p, r)).sort((a, b) => b.rawScore - a.rawScore);
  if (ranked.length < 2) return ranked;
  // Tie-break near-equal scores by relatedness to the strongest match, so sparse
  // profiles get coherent suggestions instead of arbitrary ones.
  const byId = new Map(roles.map((r) => [r.id, r]));
  const top = byId.get(ranked[0].role_id)!;
  const related = (id: string) => {
    const r = byId.get(id)!;
    return r.interests.filter((i) => top.interests.includes(i)).length + (r.category === top.category ? 1 : 0);
  };
  const [first, ...rest] = ranked;
  const bucket = (m: MatchResult) => Math.round(m.rawScore / 0.03);
  rest.sort((a, b) => bucket(b) - bucket(a) || related(b.role_id) - related(a.role_id) || b.rawScore - a.rawScore);
  return [first, ...rest];
}

/** Top 3–5: always 3, add up to 2 more while they stay within reach of the leader. */
export function topRecommendations(p: ProfileData, roles: MilitaryRole[]): MatchResult[] {
  const ranked = rankRoles(p, roles);
  const out = ranked.slice(0, 3);
  for (const m of ranked.slice(3, 5)) {
    if (m.match_score >= 50 && m.rawScore >= ranked[0].rawScore - 0.2) out.push(m);
  }
  return out;
}

/** Roles sharing interests/skills with a given role (for "similar roles"). */
export function similarRoles(role: MilitaryRole, roles: MilitaryRole[], n = 3): MilitaryRole[] {
  const skillSet = new Set(Object.keys(role.required_skills));
  return roles
    .filter((r) => r.id !== role.id)
    .map((r) => {
      const i = r.interests.filter((x) => role.interests.includes(x)).length * 2;
      const s = Object.keys(r.required_skills).filter((x) => skillSet.has(x)).length;
      const c = r.category === role.category ? 2 : 0;
      return { r, score: i + s + c };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((x) => x.r);
}
