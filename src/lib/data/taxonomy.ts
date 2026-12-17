import type {
  EnglishLevel,
  EnlistmentRange,
  ExperienceId,
  ExtraAcademicId,
  Grade,
  InterestId,
  MathLevel,
  RoleCategoryId,
  ServicePrefId,
  SkillId,
  SubjectId,
} from "@/lib/types";

export const GRADES: { id: Grade; label: string }[] = [
  { id: "9", label: "ט׳" },
  { id: "10", label: "י׳" },
  { id: "11", label: "י״א" },
  { id: "12", label: "י״ב" },
];

export const ENLISTMENT: { id: EnlistmentRange; label: string }[] = [
  { id: "within_year", label: "בתוך שנה" },
  { id: "one_to_two", label: "בעוד שנה–שנתיים" },
  { id: "over_two", label: "בעוד יותר משנתיים" },
  { id: "unspecified", label: "מעדיף/ה לא לציין" },
];

export const SUBJECTS: { id: SubjectId; label: string }[] = [
  { id: "cs", label: "מדעי המחשב" },
  { id: "physics", label: "פיזיקה" },
  { id: "chemistry", label: "כימיה" },
  { id: "biology", label: "ביולוגיה" },
  { id: "math", label: "מתמטיקה (מגמה מורחבת)" },
  { id: "electronics", label: "אלקטרוניקה" },
  { id: "robotics", label: "רובוטיקה" },
  { id: "other", label: "אחר" },
];

export const MATH_LEVELS: { id: MathLevel; label: string }[] = [
  { id: "3", label: "3 יח״ל" },
  { id: "4", label: "4 יח״ל" },
  { id: "5", label: "5 יח״ל" },
  { id: "unsure", label: "עוד לא ידוע" },
];

export const ENGLISH_LEVELS: { id: EnglishLevel; label: string }[] = [
  { id: "3", label: "3 יח״ל" },
  { id: "4", label: "4 יח״ל" },
  { id: "5", label: "5 יח״ל" },
  { id: "unsure", label: "עוד לא ידוע" },
];

export const EXTRA_ACADEMIC: { id: ExtraAcademicId; label: string }[] = [
  { id: "languages", label: "שפות (ערבית, שפות זרות)" },
  { id: "social", label: "מדעי החברה" },
  { id: "humanities", label: "היסטוריה וספרות" },
  { id: "arts", label: "אמנות ועיצוב" },
  { id: "sports", label: "חינוך גופני וספורט" },
];

export const INTERESTS: { id: InterestId; label: string; icon: string }[] = [
  { id: "programming", label: "תכנות ופיתוח תוכנה", icon: "code" },
  { id: "cyber", label: "סייבר ואבטחת מידע", icon: "shield" },
  { id: "intelligence", label: "מודיעין ומחקר", icon: "search" },
  { id: "tech_engineering", label: "טכנולוגיה והנדסה", icon: "cpu" },
  { id: "aviation", label: "תעופה", icon: "plane" },
  { id: "medicine", label: "רפואה ובריאות", icon: "heart" },
  { id: "leadership", label: "פיקוד ומנהיגות", icon: "flag" },
  { id: "field", label: "פעילות שטח", icon: "mountain" },
  { id: "strategy", label: "אסטרטגיה ופתרון בעיות", icon: "puzzle" },
  { id: "people", label: "עבודה עם אנשים", icon: "users" },
  { id: "other", label: "תחומים נוספים", icon: "plus" },
];

export const SKILLS: { id: SkillId; label: string; hint: string }[] = [
  { id: "logical", label: "חשיבה לוגית", hint: "הסקת מסקנות, חידות, רצף פעולות" },
  { id: "analytical", label: "חשיבה אנליטית", hint: "פירוק בעיה, ניתוח מידע ונתונים" },
  { id: "creativity", label: "יצירתיות", hint: "רעיונות חדשים ופתרונות לא שגרתיים" },
  { id: "problem_solving", label: "פתרון בעיות", hint: "התמודדות עם אתגרים לא מוכרים" },
  { id: "technical", label: "יכולות טכניות", hint: "מחשבים, כלים, מכשירים ומערכות" },
  { id: "communication", label: "תקשורת", hint: "הסבר, כתיבה, הקשבה והצגה" },
  { id: "teamwork", label: "עבודת צוות", hint: "שיתוף פעולה ואחריות משותפת" },
  { id: "leadership", label: "מנהיגות", hint: "הובלה, קבלת החלטות, אחריות על אחרים" },
  { id: "self_learning", label: "למידה עצמאית", hint: "ללמוד נושא חדש בלי מסגרת" },
];

export const SKILL_LEVEL_LABELS = ["", "מתחיל/ה", "בסיסי", "בינוני", "טוב", "חזק מאוד"];

export const SERVICE_PREFS: { id: ServicePrefId; label: string; hint: string }[] = [
  { id: "tech_office", label: "טכנולוגי / משרדי", hint: "עבודה מול מחשבים ומערכות" },
  { id: "field", label: "שטח", hint: "פעילות בחוץ ובתנאי שטח" },
  { id: "intel_research", label: "מודיעין ומחקר", hint: "איסוף, ניתוח והסקת מסקנות" },
  { id: "command", label: "פיקוד ומנהיגות", hint: "הובלת צוות ואחריות על אנשים" },
  { id: "people", label: "עבודה עם אנשים", hint: "הדרכה, חינוך, טיפול וליווי" },
  { id: "open", label: "פתוח/ה למגוון אפשרויות", hint: "עוד לא החלטתי — רוצה לראות הכול" },
];

export const EXPERIENCE: { id: ExperienceId; label: string }[] = [
  { id: "coding_projects", label: "פרויקטים בתכנות" },
  { id: "competitions", label: "תחרויות או אולימפיאדות" },
  { id: "youth_leadership", label: "הדרכה בתנועת נוער" },
  { id: "first_aid_volunteering", label: "התנדבות בעזרה ראשונה / רפואה" },
  { id: "sports_team", label: "קבוצת ספורט" },
  { id: "robotics_team", label: "קבוצת רובוטיקה / מייקרים" },
  { id: "tutoring", label: "שיעורי עזר / חונכות" },
  { id: "tech_hobby", label: "תחביב טכני (אלקטרוניקה, מכונאות, רחפנים)" },
];

export const CATEGORIES: { id: RoleCategoryId; label: string }[] = [
  { id: "tech", label: "טכנולוגיה ותוכנה" },
  { id: "cyber", label: "סייבר" },
  { id: "intelligence", label: "מודיעין ומחקר" },
  { id: "engineering", label: "הנדסה" },
  { id: "airforce", label: "חיל האוויר" },
  { id: "combat", label: "לחימה ושטח" },
  { id: "medical", label: "רפואה" },
  { id: "training", label: "הדרכה" },
  { id: "command", label: "פיקוד" },
  { id: "logistics", label: "לוגיסטיקה ותפעול" },
];

const byId = <T extends { id: string; label: string }>(list: T[]) =>
  Object.fromEntries(list.map((x) => [x.id, x.label])) as Record<string, string>;

export const LABELS = {
  grade: byId(GRADES),
  enlistment: byId(ENLISTMENT),
  subject: byId(SUBJECTS),
  math: byId(MATH_LEVELS),
  english: byId(ENGLISH_LEVELS),
  extra: byId(EXTRA_ACADEMIC),
  interest: byId(INTERESTS),
  skill: byId(SKILLS),
  pref: byId(SERVICE_PREFS),
  experience: byId(EXPERIENCE),
  category: byId(CATEGORIES),
};

export const OFFICIAL_REFERENCE = {
  name: "אתר ״מתגייסים״ הרשמי של צה״ל",
  url: "https://www.mitgaisim.idf.il",
};
