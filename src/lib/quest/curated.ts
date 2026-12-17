/**
 * Builds a level from the built-in bank — no AI involved, so the journey always works.
 * Quizzes are chosen from the role's most relevant skills; the written task is a template
 * filled with the role's own (sample) description. Levels built here are marked source:"curated".
 */
import type { MilitaryRole, Mission, QuestLevel, SkillId } from "@/lib/types";
import { uid } from "@/lib/utils";
import { BANK, BANK_SKILL_LABEL, type BankSkill } from "./bank";
import { LEVEL_ARC } from "./quest";

const TO_BANK: Record<SkillId, BankSkill> = {
  logical: "logical",
  analytical: "analytical",
  problem_solving: "problem_solving",
  creativity: "problem_solving",
  technical: "technical",
  communication: "communication",
  teamwork: "communication",
  leadership: "communication",
  self_learning: "learning",
};
const DEFAULT_ORDER: BankSkill[] = ["logical", "analytical", "problem_solving", "learning", "communication", "technical"];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Skills ordered by relevance to the role (distinct, mapped to bank topics). */
export function bankSkillsFor(role: MilitaryRole): BankSkill[] {
  const ranked = (Object.entries(role.required_skills) as [SkillId, number][]).sort((a, b) => b[1] - a[1]).map(([s]) => TO_BANK[s]);
  return [...new Set([...ranked, ...DEFAULT_ORDER])];
}

function quiz(role: MilitaryRole, level: number, skill: BankSkill, slot: number): Mission {
  const rand = rng(hash(`${role.id}:${level}:${skill}:${slot}`));
  const questions = BANK[skill][level].map(([text, correct, wrong, explanation]) => {
    const options = [correct, ...wrong];
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    return { id: uid(), text, options, correctIndex: options.indexOf(correct), explanation };
  });
  return {
    id: uid(),
    title: `חידון: ${BANK_SKILL_LABEL[skill]}`,
    goal: `לחדד ${BANK_SKILL_LABEL[skill]}, מיומנות שרלוונטית לתפקיד ${role.title}`,
    kind: "quiz",
    skill: null,
    minutes: 6 + level,
    intro: `שלוש שאלות ברמה ${level} מתוך 5. חשבו על כל שאלה ובחרו את התשובה הטובה ביותר. בסוף תראו הסבר לכל שאלה.`,
    tips: ["אין לחץ זמן. עדיף להבין מאשר למהר."],
    questions,
    status: "todo",
  };
}

function open(role: MilitaryRole, level: number, a: BankSkill, b: BankSkill): Mission {
  const resp = role.responsibilities[(level - 1) % Math.max(1, role.responsibilities.length)] ?? role.summary;
  const skillA = BANK_SKILL_LABEL[a];
  const skillB = BANK_SKILL_LABEL[b];
  const T: Record<number, { title: string; goal: string; prompt: string; selfCheck: string[] }> = {
    1: {
      title: "מה אני יודע/ת על התפקיד?",
      goal: "להבין את התחום ולנסח שאלות לבירור",
      prompt: `קראו את תיאור התפקיד "${role.title}" בדף התפקיד. כתבו במילים שלכם במה התפקיד עוסק לדעתכם, מה מעניין אתכם בו, ושאלה אחת שהייתם רוצים לברר עם גורם רשמי (כמו יועץ/ת או קצין/ת מיון).`,
      selfCheck: ["האם הסברתי את התפקיד במילים שלי ולא בהעתקה?", "האם ציינתי משהו שמעניין אותי באמת?", "האם השאלה שלי ניתנת לבירור בגורם רשמי?"],
    },
    2: {
      title: "מיומנות אחת, צעד אחד",
      goal: "לקשר בין אחריות בתפקיד לבין מיומנות שאפשר לתרגל",
      prompt: `אחת מהאחריות הכלליות המתוארות לתפקיד היא: "${resp}". הסבירו איזו מיומנות תעזור בה, ומה תעשו השבוע כדי לתרגל אותה (פעולה אחת קונקרטית).`,
      selfCheck: ["האם בחרתי מיומנות אחת וברורה?", "האם הפעולה שבחרתי קטנה מספיק כדי לבצע השבוע?", "האם ברור איך אדע שהצלחתי?"],
    },
    3: {
      title: "תכנית תרגול לשבוע",
      goal: "לתכנן תרגול ממוקד",
      prompt: `בנו תכנית תרגול לשבוע הקרוב סביב שתי מיומנויות: ${skillA} ו${skillB}. כתבו שלוש פעולות קונקרטיות (מה, מתי וכמה זמן), ואיך תבדקו בסוף השבוע אם התקדמתם.`,
      selfCheck: ["האם לכל פעולה יש זמן ומשך?", "האם התכנית ריאלית ביחס ללו״ז שלי?", "האם הגדרתי איך אבדוק התקדמות?"],
    },
    4: {
      title: "תרחיש: משימה בצוות",
      goal: "לתרגל קבלת החלטות ותקשורת בלחץ זמן",
      prompt: `תרחיש כללי: אתם אחראים על פרויקט קבוצתי שמסתיים בעוד 3 ימים, ואחד מחברי הצוות לא עונה להודעות. כתבו מה תעשו, בסדר פעולות, ומדוע. ציינו אילו מיומנויות שרלוונטיות לתפקיד "${role.title}" מופעלות כאן.`,
      selfCheck: ["האם יש סדר פעולות ברור?", "האם שקלתי גם את חבר הצוות ולא רק את המשימה?", "האם הסברתי למה בחרתי כך?"],
    },
    5: {
      title: "סיכום המסע",
      goal: "לסכם למידה ולתכנן המשך",
      prompt: `סכמו את המסע: שלושה דברים שלמדתם, מיומנות אחת שעדיין כדאי לחזק, והצעד הבא שלכם. הוסיפו גם מה תרצו לברר מול גורם רשמי לגבי "${role.title}" (המידע ב-PIVOT לא מאומת).`,
      selfCheck: ["האם הדברים שציינתי באמת למדתי ולא רק ניסחתי יפה?", "האם הצעד הבא קונקרטי?", "האם יש לי רשימת שאלות לגורם רשמי?"],
    },
  };
  const t = T[level];
  return {
    id: uid(),
    title: t.title,
    goal: t.goal,
    kind: "open",
    skill: null,
    minutes: 10,
    intro: "משימה כתובה קצרה: 3–6 משפטים במילים שלכם. אין תשובה אחת נכונה. בסוף תקבלו שאלות לבדיקה עצמית (ומשוב AI אם הוא זמין).",
    prompt: t.prompt,
    selfCheck: t.selfCheck,
    status: "todo",
  };
}

export function buildCuratedLevel(role: MilitaryRole, level: number, now = new Date().toISOString()): QuestLevel | null {
  const arc = LEVEL_ARC.find((a) => a.level === level);
  if (!arc) return null;
  const skills = bankSkillsFor(role);
  const n = skills.length;
  const a = skills[(2 * (level - 1)) % n];
  let b = skills[(2 * (level - 1) + 1) % n];
  if (b === a) b = skills[(2 * (level - 1) + 2) % n];
  return { level, title: arc.title, theme: arc.theme, generated_at: now, source: "curated", missions: [quiz(role, level, a, 1), quiz(role, level, b, 2), open(role, level, a, b)] };
}
