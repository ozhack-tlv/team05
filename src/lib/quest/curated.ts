/**
 * Builds a level from the built-in bank — no AI involved, so the journey always works.
 * Quizzes are chosen from the role's most relevant skills (phase "tzav") or from fixed topics
 * (phases "meah" and "enlist"); the written task is a template. Levels built here are marked
 * source:"curated". Questions the user already answered in this quest are not repeated.
 */
import type { MilitaryRole, Mission, Phase, PlanItem, Quest, QuestLevel, SkillId } from "@/lib/types";
import { uid } from "@/lib/utils";
import { BANK, BANK_SKILL_LABEL, type BankSkill } from "./bank";
import { nextLevelNumber, planFor } from "./quest";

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

type Candidate = [BankSkill, number];

/** First candidate whose questions the user has not seen yet (falls back to the first). */
function pick(cands: Candidate[], used: Set<string>): Candidate {
  const free = cands.find(([s, l]) => BANK[s][l] && !used.has(BANK[s][l]![0][0]));
  if (free) return free;
  // Preferred topics are exhausted: take any unseen bank level so questions are never repeated.
  const all: Candidate[] = (Object.keys(BANK) as BankSkill[]).flatMap((s) => Object.keys(BANK[s]).map((l): Candidate => [s, Number(l)]));
  const any = all.find(([s, l]) => !used.has(BANK[s][l]![0][0]));
  return any ?? cands.find(([s, l]) => BANK[s][l]) ?? cands[0];
}

function quiz(role: MilitaryRole, phase: Phase, index: number, [skill, level]: Candidate, slot: number): Mission {
  const rand = rng(hash(`${role.id}:${phase}:${index}:${skill}:${slot}`));
  const questions = (BANK[skill][level] ?? []).map(([text, correct, wrong, explanation]) => {
    const options = [correct, ...wrong];
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    return { id: uid(), text, options, correctIndex: options.indexOf(correct), explanation };
  });
  const why = phase === "tzav" ? `מיומנות שרלוונטית לתפקיד ${role.title}` : phase === "meah" ? "כישור שימושי ליום הקבוצה המקוון" : "כישור שימושי לקראת הגיוס";
  return {
    id: uid(),
    title: `חידון: ${BANK_SKILL_LABEL[skill]}`,
    goal: `לחדד ${BANK_SKILL_LABEL[skill]}, ${why}`,
    kind: "quiz",
    skill: null,
    minutes: 6 + index,
    intro: "שלוש שאלות. חשבו על כל שאלה ובחרו את התשובה הטובה ביותר. בסוף תראו הסבר לכל שאלה.",
    tips: ["אין לחץ זמן. עדיף להבין מאשר למהר."],
    questions,
    status: "todo",
  };
}

type OpenTpl = { title: string; goal: string; prompt: string; selfCheck: string[] };

function openTemplates(role: MilitaryRole, phase: Phase, index: number, a: BankSkill, b: BankSkill): OpenTpl {
  const resp = role.responsibilities[(index - 1) % Math.max(1, role.responsibilities.length)] ?? role.summary;
  const skillA = BANK_SKILL_LABEL[a];
  const skillB = BANK_SKILL_LABEL[b];
  const T: Record<Phase, OpenTpl[]> = {
    tzav: [
      { title: "מה אני יודע/ת על התפקיד?", goal: "להבין את התחום ולנסח שאלות לבירור", prompt: `קראו את תיאור התפקיד "${role.title}" בדף התפקיד. כתבו במילים שלכם במה התפקיד עוסק לדעתכם, מה מעניין אתכם בו, ושאלה אחת שהייתם רוצים לברר עם גורם רשמי (כמו יועץ/ת או קצין/ת מיון).`, selfCheck: ["האם הסברתי את התפקיד במילים שלי ולא בהעתקה?", "האם ציינתי משהו שמעניין אותי באמת?", "האם השאלה שלי ניתנת לבירור בגורם רשמי?"] },
      { title: "מיומנות אחת, צעד אחד", goal: "לקשר בין אחריות בתפקיד לבין מיומנות שאפשר לתרגל", prompt: `אחת מהאחריות הכלליות המתוארות לתפקיד היא: "${resp}". הסבירו איזו מיומנות תעזור בה, ומה תעשו השבוע כדי לתרגל אותה (פעולה אחת קונקרטית).`, selfCheck: ["האם בחרתי מיומנות אחת וברורה?", "האם הפעולה קטנה מספיק כדי לבצע השבוע?", "האם ברור איך אדע שהצלחתי?"] },
      { title: "תכנית תרגול לשבוע", goal: "לתכנן תרגול ממוקד", prompt: `בנו תכנית תרגול לשבוע הקרוב סביב שתי מיומנויות: ${skillA} ו${skillB}. כתבו שלוש פעולות קונקרטיות (מה, מתי וכמה זמן), ואיך תבדקו בסוף השבוע אם התקדמתם.`, selfCheck: ["האם לכל פעולה יש זמן ומשך?", "האם התכנית ריאלית ביחס ללו״ז שלי?", "האם הגדרתי איך אבדוק התקדמות?"] },
      { title: "תרחיש: משימה בצוות", goal: "לתרגל קבלת החלטות ותקשורת בלחץ זמן", prompt: `תרחיש כללי: אתם אחראים על פרויקט קבוצתי שמסתיים בעוד 3 ימים, ואחד מחברי הצוות לא עונה להודעות. כתבו מה תעשו, בסדר פעולות, ומדוע. ציינו אילו מיומנויות שרלוונטיות לתפקיד "${role.title}" מופעלות כאן.`, selfCheck: ["האם יש סדר פעולות ברור?", "האם שקלתי גם את חבר הצוות ולא רק את המשימה?", "האם הסברתי למה בחרתי כך?"] },
      { title: "סיכום השלב", goal: "לסכם למידה ולתכנן המשך", prompt: `סכמו את השלב: שלושה דברים שלמדתם, מיומנות אחת שעדיין כדאי לחזק, והצעד הבא שלכם. הוסיפו מה תרצו לברר מול גורם רשמי לגבי "${role.title}" (המידע ב-PIVOT לא מאומת).`, selfCheck: ["האם הדברים שציינתי באמת למדתי?", "האם הצעד הבא קונקרטי?", "האם יש לי רשימת שאלות לגורם רשמי?"] },
    ],
    meah: [
      { title: "הצגה עצמית בשיחת וידאו", goal: "להציג את עצמך בקצרה ובבהירות", prompt: `כתבו הצגה עצמית של 4–5 משפטים שהייתם אומרים בפגישת וידאו קבוצתית: מי אתם, מה מעניין אתכם, ולמה התחום של "${role.title}" מושך אתכם.`, selfCheck: ["האם ההצגה קצרה וברורה?", "האם אמרתי משהו אישי ואמיתי?", "האם הייתי מרגיש/ה בנוח להגיד אותה בקול?"] },
      { title: "חושבים בקול בקבוצה", goal: "לתרגל פתיחת דיון והשתתפות של כולם", prompt: "תרחיש כללי: הקבוצה צריכה להחליט איך לחלק 4 משימות בין 4 אנשים בתוך שעה. כתבו מה הייתם אומרים בדקה הראשונה כדי לעזור לקבוצה להתארגן, ואיך הייתם מוודאים שכולם משתתפים.", selfCheck: ["האם הצעתי דרך פעולה ולא רק ביקורת?", "האם הזמנתי גם אחרים לדבר?", "האם הייתי ברור/ה ותמציתי/ת?"] },
      { title: "סיכום תרגול קבוצתי", goal: "ללמוד מחוויית עבודת צוות", prompt: "תארו מצב קבוצתי (בית ספר, ספורט, התנדבות) שבו עזרתם לצוות להצליח או שלמדתם ממנו. מה היה תפקידכם, ומה הייתם עושים אחרת?", selfCheck: ["האם תיארתי מצב אמיתי וקונקרטי?", "האם ציינתי את התרומה שלי ולא רק של אחרים?", "האם יש לקח ברור?"] },
    ],
    enlist: [
      { title: "תכנית שבוע לפני הגיוס", goal: "לתכנן סדר יום ולהגדיר עדיפויות", prompt: "כתבו סדר יום לשבוע האחרון לפני הגיוס: שינה, כושר, ארגון אישי ולמידה. מה הדבר החשוב ביותר בעיניכם בשבוע הזה, ולמה?", selfCheck: ["האם התכנית ריאלית?", "האם בחרתי עדיפות אחת ברורה?", "האם יש בה גם זמן למנוחה?"] },
      { title: "מתמודדים עם שינוי", goal: "ללמוד מהתמודדות קודמת עם מצב חדש", prompt: "תארו מצב חדש שהתמודדתם איתו (כיתה חדשה, קבוצה חדשה, מסגרת חדשה). מה עזר לכם להסתגל, ואיך תיישמו זאת בתחילת השירות?", selfCheck: ["האם תיארתי מצב אמיתי?", "האם זיהיתי מה עזר לי?", "האם הלקח ישים גם להמשך?"] },
      { title: "מכתב לעצמי ליום הגיוס", goal: "לסכם את המסע ולהציב כיוון", prompt: `כתבו מכתב קצר לעצמכם ליום הגיוס: מה למדתם במסע, מה אתם לוקחים איתכם, ושלוש שאלות שתרצו לברר מול גורם רשמי לגבי "${role.title}".`, selfCheck: ["האם המכתב אישי וכנה?", "האם הדברים שציינתי באמת למדתי?", "האם השאלות ניתנות לבירור בגורם רשמי?"] },
    ],
  };
  const list = T[phase];
  return list[(index - 1) % list.length];
}

function open(role: MilitaryRole, phase: Phase, index: number, a: BankSkill, b: BankSkill): Mission {
  const t = openTemplates(role, phase, index, a, b);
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

/** Questions the user has already seen in this quest, so they are not repeated. */
function usedTexts(quest: Quest | undefined): Set<string> {
  return new Set((quest?.levels ?? []).flatMap((l) => l.missions.flatMap((m) => (m.questions ?? []).map((q) => q.text))));
}

export function buildCuratedLevel(role: MilitaryRole, phase: Phase, index: number, quest?: Quest, now = new Date().toISOString()): QuestLevel | null {
  const plan: PlanItem | undefined = planFor(quest, phase)[index - 1];
  if (!plan || index < 1) return null;
  const used = usedTexts(quest);
  const skills = bankSkillsFor(role);
  const n = skills.length;
  const rot = (k: number) => skills[(k + n * 10) % n];
  let a: Candidate, b: Candidate;
  if (phase === "tzav") {
    const lv = Math.min(index, 5);
    const k = 2 * (index - 1);
    a = pick([0, 1, 2, 3, 4, 5].map((d): Candidate => [rot(k + d), lv]), used);
    b = pick([1, 2, 3, 4, 5, 0].map((d): Candidate => [rot(k + d), lv]), new Set([...used, BANK[a[0]][a[1]]![0][0]]));
  } else if (phase === "meah") {
    const tl = Math.min(index, 3);
    a = pick([["teamwork", tl], ["teamwork", 1], ["teamwork", 2], ["teamwork", 3]], used);
    b = pick([["communication", Math.min(index + 2, 5)], ["communication", 3], ["communication", 4], ["communication", 5]], new Set([...used, BANK[a[0]][a[1]]![0][0]]));
  } else {
    const l = Math.min(index + 2, 5);
    a = pick([["learning", l], ["learning", 3], ["learning", 4], ["learning", 5]], used);
    b = pick([["problem_solving", l], ["problem_solving", 3], ["problem_solving", 4], ["problem_solving", 5]], new Set([...used, BANK[a[0]][a[1]]![0][0]]));
  }
  const levelNo = nextLevelNumber(quest);
  return {
    level: levelNo,
    phase,
    index,
    title: plan.title,
    theme: plan.theme,
    generated_at: now,
    source: "curated",
    missions: [quiz(role, phase, index, a, 1), quiz(role, phase, index, b, 2), open(role, phase, index, a[0], b[0])],
  };
}
