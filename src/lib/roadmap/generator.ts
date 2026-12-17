/**
 * Personal roadmap + skill-gap analysis (PRD §5.4). Template-based and
 * deterministic, so it works without any AI provider.
 * "Suggested level" is a preparation focus — never an eligibility claim.
 */
import type {
  InterestId,
  MilitaryRole,
  Priority,
  ProfileData,
  Roadmap,
  RoadmapTask,
  SkillGap,
  SkillId,
  TaskCategory,
} from "@/lib/types";
import { uid } from "@/lib/utils";

interface Template {
  key: string;
  title: string;
  description: string;
  category: TaskCategory;
  duration: string;
}

const SKILL_TASKS: Record<SkillId, Template[]> = {
  logical: [
    { key: "logic-puzzles", title: "תרגול חשיבה לוגית שבועי", description: "לפתור 3–4 חידות היגיון או סודוקו בשבוע, ולרשום איך הגעת לפתרון.", category: "logical", duration: "20 דק׳ × 3 בשבוע, חודש" },
    { key: "logic-sequences", title: "תרגול סדרות ודפוסים", description: "לעבוד עם חוברת או אתר תרגול של סדרות מספרים וצורות, ולהעלות בהדרגה את רמת הקושי.", category: "logical", duration: "3 שבועות" },
  ],
  analytical: [
    { key: "analyze-article", title: "ניתוח כתבה או מחקר קצר", description: "לבחור כתבה בנושא שמעניין אותך, לסכם טענות מרכזיות, ראיות וחולשות בעמוד אחד.", category: "analytical", duration: "שעה בשבוע, חודש" },
    { key: "data-sheet", title: "פרויקט נתונים קטן בגיליון", description: "לאסוף נתונים פשוטים (ספורט, מזג אוויר, הוצאות) בגיליון אלקטרוני ולהסיק 3 מסקנות עם גרף.", category: "analytical", duration: "שבועיים" },
  ],
  creativity: [
    { key: "idea-journal", title: "יומן רעיונות", description: "לרשום כל שבוע בעיה יומיומית ושלושה פתרונות שונים לה, כולל אחד ״מטורף״.", category: "creativity", duration: "10 דק׳ בשבוע, חודש" },
  ],
  problem_solving: [
    { key: "challenge-platform", title: "אתגרי פתרון בעיות", description: "לפתור אתגר אחד בשבוע מאתר תרגול (מתמטי, תכנותי או לוגי) ולהסביר לעצמך את הפתרון.", category: "problem_solving", duration: "שעה בשבוע, 6 שבועות" },
    { key: "competition", title: "השתתפות בתחרות לימודית", description: "לאתר תחרות או אולימפיאדה בבית הספר או ברשות המקומית ולהשתתף בה — התוצאה פחות חשובה מהתהליך.", category: "problem_solving", duration: "לפי מועד התחרות" },
  ],
  technical: [
    { key: "tech-basics", title: "היכרות עם מבנה המחשב והרשת", description: "ללמוד בקורס חינמי מקוון את יסודות החומרה, מערכות ההפעלה והרשתות.", category: "technical", duration: "4 שבועות" },
    { key: "hands-on", title: "פרויקט ״ידיים על המכשיר״", description: "לפרק ולהרכיב מכשיר ישן, לבנות ערכת אלקטרוניקה בסיסית או להתקין מערכת הפעלה על מחשב ישן.", category: "technical", duration: "2–3 שבועות" },
  ],
  communication: [
    { key: "present", title: "הצגת נושא מול קבוצה", description: "להכין הצגה של 5 דקות בנושא שמעניין אותך ולהציג בכיתה, בתנועה או מול משפחה. לבקש משוב.", category: "communication", duration: "שבוע" },
    { key: "writing", title: "כתיבה תמציתית", description: "לסכם כל שבוע נושא מורכב בפסקה אחת ברורה — ולבדוק אם מישהו אחר מבין אותה.", category: "communication", duration: "חודש" },
  ],
  teamwork: [
    { key: "team-project", title: "פרויקט צוותי", description: "להצטרף לפרויקט קבוצתי (בית ספר, התנדבות, ספורט) ולקחת אחריות על חלק מוגדר.", category: "teamwork", duration: "חודש–חודשיים" },
  ],
  leadership: [
    { key: "lead-activity", title: "הובלת פעילות", description: "לתכנן ולהוביל פעילות אחת לקבוצה — בתנועת נוער, בכיתה או בהתנדבות — ולסכם מה למדת.", category: "leadership", duration: "2–3 שבועות" },
    { key: "mentor", title: "חונכות לתלמיד/ה צעיר/ה", description: "ללוות תלמיד/ה צעיר/ה בלימודים או בתחביב לאורך זמן. מפתח אחריות, סבלנות והקשבה.", category: "leadership", duration: "שעה בשבוע, חודשיים" },
  ],
  self_learning: [
    { key: "online-course", title: "השלמת קורס מקוון עצמאי", description: "לבחור קורס חינמי בנושא קשור לתפקיד, לקבוע לוח זמנים ולהשלים אותו עד הסוף.", category: "self_learning", duration: "4–6 שבועות" },
  ],
};

const INTEREST_TASKS: Partial<Record<InterestId, Template[]>> = {
  programming: [
    { key: "python-basics", title: "לימוד יסודות Python", description: "משתנים, תנאים, לולאות ופונקציות — דרך קורס מקוון חינמי ותרגול יומי קצר.", category: "technical", duration: "4–6 שבועות" },
    { key: "small-project", title: "בניית פרויקט תכנות קטן", description: "לבנות מחשבון, משחק טקסט או בוט פשוט, ולשמור את הקוד ב-GitHub.", category: "problem_solving", duration: "3 שבועות" },
  ],
  cyber: [
    { key: "linux-basics", title: "היכרות עם Linux ושורת הפקודה", description: "ללמוד פקודות בסיס, מבנה קבצים והרשאות בסביבת תרגול בטוחה (מכונה וירטואלית).", category: "technical", duration: "3 שבועות" },
    { key: "ctf-beginner", title: "אתגרי CTF למתחילים", description: "לפתור אתגרים חוקיים בפלטפורמות לימוד מוכרות. לעולם לא לתרגל על מערכות שאינן שלך.", category: "problem_solving", duration: "שעה בשבוע, חודשיים" },
  ],
  intelligence: [
    { key: "news-analysis", title: "מעקב וניתוח חדשות", description: "לעקוב אחרי נושא אחד בחדשות לאורך חודש ממספר מקורות, ולכתוב סיכום והערכה משלך.", category: "analytical", duration: "חודש" },
  ],
  tech_engineering: [
    { key: "electronics-kit", title: "פרויקט אלקטרוניקה בסיסי", description: "לבנות מעגל פשוט עם ערכת Arduino או דומה — נורה, חיישן, מנוע.", category: "technical", duration: "3 שבועות" },
  ],
  aviation: [
    { key: "flight-physics", title: "הבנת עקרונות הטיסה", description: "ללמוד על עילוי, גרר ודחף, ולהיעזר בסימולטור טיסה ביתי כדי להכיר מושגי ניווט בסיסיים.", category: "technical", duration: "3 שבועות" },
  ],
  medicine: [
    { key: "first-aid", title: "קורס עזרה ראשונה", description: "להשתתף בקורס עזרה ראשונה מוכר ולשקול התנדבות בארגון רפואי או הצלה.", category: "teamwork", duration: "לפי הקורס" },
  ],
  leadership: [
    { key: "youth-movement", title: "תפקיד הדרכה או אחריות", description: "לקחת תפקיד בתנועת נוער, במועצת תלמידים או בהתנדבות שמחייב הובלה של אחרים.", category: "leadership", duration: "שנה" },
  ],
  people: [
    { key: "volunteer", title: "התנדבות קבועה בקהילה", description: "להתנדב באופן קבוע עם ילדים, קשישים או אוכלוסיות מגוונות — מפתח הקשבה ותקשורת.", category: "communication", duration: "שעתיים בשבוע" },
  ],
};

const ROLE_RESEARCH: Template = {
  key: "role-research",
  title: "לבדוק את פרטי התפקיד במקור רשמי",
  description: "לקרוא על התפקיד באתר הרשמי של צה״ל ולשוחח עם גורם מוסמך (כגון קצין/ת מיון או יועץ/ת בית הספר) לגבי תנאי סף ותהליכי מיון. המידע ב-PIVOT אינו מאומת.",
  category: "role_research",
  duration: "שעה–שעתיים",
};

const TALK_TO_PEOPLE: Template = {
  key: "talk",
  title: "שיחה עם מי ששירת/ה בתחום",
  description: "לשוחח עם בוגר/ת של תחום דומה ולשאול על אופי העבודה, מה אהב/ה ומה היה מאתגר. זכור/י שכל חוויה אישית שונה.",
  category: "role_research",
  duration: "שעה",
};

const MATH_TASK: Template = { key: "math", title: "חיזוק מתמטיקה", description: "לקבוע זמן תרגול קבוע במתמטיקה ולבדוק עם המורה אפשרות להעמיק או לשפר רמה.", category: "academics", duration: "שעתיים בשבוע, מתמשך" };
const ENGLISH_TASK: Template = { key: "english", title: "שיפור הבנת הנקרא באנגלית", description: "לקרוא כתבה או מאמר טכני קצר באנגלית 3 פעמים בשבוע ולרשום מילים חדשות.", category: "academics", duration: "20 דק׳ × 3 בשבוע" };
const FITNESS_TASK: Template = { key: "fitness", title: "שגרת כושר הדרגתית", description: "לבנות שגרת אימונים הדרגתית ובטוחה (ריצה, כוח, גמישות). מומלץ להתייעץ עם איש/אשת מקצוע לפני תחילת אימון.", category: "fitness", duration: "3 פעמים בשבוע, מתמשך" };

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

export function analyzeGaps(p: ProfileData, role: MilitaryRole): SkillGap[] {
  return (Object.entries(role.required_skills) as [SkillId, 1 | 2 | 3][])
    .map(([skill, relevance]) => {
      const current = typeof p.skills[skill] === "number" ? (p.skills[skill] as number) : null;
      const suggested = relevance === 3 ? 4 : relevance === 2 ? 3 : 3;
      return { skill, relevance, current, suggested, gap: Math.max(0, suggested - (current ?? 2)) };
    })
    .sort((a, b) => b.relevance - a.relevance || b.gap - a.gap);
}

function makeTask(t: Template, priority: Priority, roadmapId: string, now: string): RoadmapTask {
  return {
    id: uid(),
    roadmap_id: roadmapId,
    title: t.title,
    description: t.description,
    category: t.category,
    priority,
    status: "todo",
    estimated_duration: t.duration,
    due_date: null,
    custom: false,
    created_at: now,
  };
}

export function buildRoadmap(p: ProfileData, role: MilitaryRole, userId: string): Roadmap {
  const now = new Date().toISOString();
  const id = uid();
  const gaps = analyzeGaps(p, role);
  const chosen = new Map<string, { t: Template; pr: Priority }>();
  const add = (t: Template, pr: Priority) => {
    const prev = chosen.get(t.key);
    if (!prev || PRIORITY_RANK[pr] < PRIORITY_RANK[prev.pr]) chosen.set(t.key, { t, pr });
  };

  add(ROLE_RESEARCH, "high");
  add(TALK_TO_PEOPLE, "medium");

  // Skill gaps → tasks
  for (const g of gaps) {
    const templates = SKILL_TASKS[g.skill];
    if (g.gap >= 2 || (g.relevance === 3 && g.current === null)) {
      templates.slice(0, 2).forEach((t, i) => add(t, i === 0 ? "high" : "medium"));
    } else if (g.gap === 1) {
      add(templates[0], g.relevance === 3 ? "high" : "medium");
    } else if (g.relevance === 3) {
      add(templates[0], "low"); // keep a strength sharp
    }
  }

  // Role domain → practical tasks
  role.interests.slice(0, 2).forEach((i, idx) => {
    (INTEREST_TASKS[i] ?? []).forEach((t) => add(t, idx === 0 ? "high" : "medium"));
  });

  if (role.mathHeavy && p.mathLevel !== "5") add(MATH_TASK, p.mathLevel === "3" ? "high" : "medium");
  if (role.englishHeavy && p.englishLevel !== "5") add(ENGLISH_TASK, "medium");
  if (role.physicallyDemanding) add(FITNESS_TASK, p.includeFitness && (p.fitness ?? 3) <= 2 ? "high" : "medium");

  const tasks = [...chosen.values()]
    .map(({ t, pr }) => makeTask(t, pr, id, now))
    .sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority])
    .slice(0, 14);

  return { id, user_id: userId, role_id: role.id, tasks, gaps, progress: 0, created_at: now, updated_at: now };
}

export function computeProgress(tasks: RoadmapTask[]): number {
  if (tasks.length === 0) return 0;
  const pts = tasks.reduce((a, t) => a + (t.status === "done" ? 1 : t.status === "in_progress" ? 0.4 : 0), 0);
  return Math.round((pts / tasks.length) * 100);
}

export function newCustomTask(roadmapId: string, data: Pick<RoadmapTask, "title" | "description" | "category" | "priority" | "estimated_duration" | "due_date">): RoadmapTask {
  return { ...data, id: uid(), roadmap_id: roadmapId, status: "todo", custom: true, created_at: new Date().toISOString() };
}
