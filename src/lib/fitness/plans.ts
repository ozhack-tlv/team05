import type { FitLevel } from "./config";

/**
 * General fitness preparation programs: gradual progression, recovery, bodyweight and easy cardio only.
 * No military-style selection simulations, no extreme challenges. The UI always tells the group to
 * consult a qualified coach (especially minors).
 */
export interface Exercise { name: string; how: string; sets?: number; reps?: string; seconds?: number; rest: number }
export interface Block { title: string; minutes: number; items: Exercise[] }
export interface SessionTemplate { id: string; title: string; goal: string; warmup: Block; main: Block; cooldown: Block }

const warm = (extra?: Exercise): Block => ({
  title: "חימום",
  minutes: 8,
  items: [
    { name: "הליכה מהירה או ריצה קלה", how: "בקצב שבו אפשר לדבר בקלות.", seconds: 180, rest: 0 },
    { name: "סיבובי כתפיים וירכיים", how: "תנועות גדולות ואיטיות, 10 לכל כיוון.", seconds: 60, rest: 0 },
    { name: "סקוואט איטי בלי משקל", how: "ירידה מבוקרת, הברכיים בכיוון האצבעות.", reps: "10", sets: 1, rest: 20 },
    ...(extra ? [extra] : []),
  ],
});
const cool = (): Block => ({
  title: "שחרור",
  minutes: 7,
  items: [
    { name: "הליכה איטית", how: "מורידים דופק בהדרגה.", seconds: 180, rest: 0 },
    { name: "מתיחת ירכיים ושוקיים", how: "החזקה של 30 שניות לכל צד, בלי כאב.", seconds: 120, rest: 0 },
    { name: "מתיחת חזה וכתפיים", how: "נשימה רגועה, בלי לקפוץ.", seconds: 90, rest: 0 },
  ],
});

export const PLANS: Record<FitLevel, SessionTemplate[]> = {
  beginner: [
    { id: "b1", title: "ריצה–הליכה", goal: "לבנות סיבולת בהדרגה", warmup: warm(), cooldown: cool(),
      main: { title: "אינטרוולים קלים", minutes: 18, items: [
        { name: "ריצה קלה", how: "קצב שאפשר לדבר בו. אם אי אפשר, מאטים.", seconds: 60, sets: 6, rest: 120 },
        { name: "הליכה פעילה", how: "בין הריצות. לא עוצרים לגמרי.", seconds: 120, rest: 0 } ] } },
    { id: "b2", title: "כוח בסיסי", goal: "לחזק רגליים, חזה וליבה עם משקל הגוף", warmup: warm(), cooldown: cool(),
      main: { title: "מעגל כוח", minutes: 20, items: [
        { name: "סקוואט", how: "גב ישר, ירידה עד נוחות.", sets: 3, reps: "10", rest: 60 },
        { name: "שכיבות סמיכה על ברכיים או בשיפוע", how: "הגוף בקו ישר, ירידה איטית.", sets: 3, reps: "6–8", rest: 60 },
        { name: "גשר ישבן", how: "מעלים אגן, מחזיקים שנייה למעלה.", sets: 3, reps: "12", rest: 45 },
        { name: "פלאנק", how: "מרפקים מתחת לכתפיים, הבטן מכווצת.", sets: 3, seconds: 20, rest: 45 } ] } },
    { id: "b3", title: "ניידות וסיבולת קלה", goal: "תנועה נעימה והתאוששות פעילה", warmup: warm(), cooldown: cool(),
      main: { title: "הליכה מהירה ותנועתיות", minutes: 20, items: [
        { name: "הליכה מהירה", how: "קצב יציב, נושמים מהאף כשאפשר.", seconds: 900, rest: 0 },
        { name: "מתיחות דינמיות", how: "לאנג׳ הליכה ורגל מתנדנדת, 8 לכל צד.", sets: 2, reps: "8", rest: 30 } ] } },
  ],
  intermediate: [
    { id: "i1", title: "ריצה בקצב", goal: "לשפר סיבולת לב-ריאה", warmup: warm(), cooldown: cool(),
      main: { title: "אינטרוולים בינוניים", minutes: 25, items: [
        { name: "ריצה בקצב נוח-מאומץ", how: "אפשר לומר משפטים קצרים בלבד.", seconds: 180, sets: 5, rest: 90 },
        { name: "ריצה קלה לשחרור", how: "5 דקות בסוף, בלי מאמץ.", seconds: 300, rest: 0 } ] } },
    { id: "i2", title: "כוח עליון ותחתון", goal: "לחזק את כל הגוף עם משקל הגוף", warmup: warm(), cooldown: cool(),
      main: { title: "מעגל כוח", minutes: 25, items: [
        { name: "שכיבות סמיכה", how: "מלאות, ירידה מבוקרת.", sets: 4, reps: "8–12", rest: 60 },
        { name: "לאנג׳ לסירוגין", how: "ברך קדמית מעל הקרסול.", sets: 3, reps: "10 לכל צד", rest: 60 },
        { name: "חתירה עם גומייה או שולחן יציב", how: "משלבים שכמות, בלי לעגל את הגב.", sets: 3, reps: "10", rest: 60 },
        { name: "פלאנק צידי", how: "גוף בקו ישר.", sets: 3, seconds: 25, rest: 45 } ] } },
    { id: "i3", title: "ליבה ויציבות", goal: "לחזק בטן, גב תחתון ויציבות", warmup: warm(), cooldown: cool(),
      main: { title: "ליבה", minutes: 20, items: [
        { name: "דד באג", how: "הגב התחתון צמוד לרצפה.", sets: 3, reps: "10 לכל צד", rest: 45 },
        { name: "ציפור-כלב", how: "תנועה איטית, אגן יציב.", sets: 3, reps: "10 לכל צד", rest: 45 },
        { name: "פלאנק", how: "גוף בקו ישר, נשימה רגועה.", sets: 3, seconds: 40, rest: 45 } ] } },
  ],
  advanced: [
    { id: "a1", title: "ריצת סיבולת", goal: "לשמור ולהעלות סיבולת בצורה מבוקרת", warmup: warm(), cooldown: cool(),
      main: { title: "ריצה רציפה ואינטרוולים", minutes: 30, items: [
        { name: "ריצה רציפה בקצב יציב", how: "מרגישים שאפשר להמשיך עוד קצת.", seconds: 900, rest: 120 },
        { name: "אינטרוול מהיר", how: "מאמץ גבוה אך לא מרבי. עוצרים אם יש כאב.", seconds: 60, sets: 4, rest: 120 } ] } },
    { id: "a2", title: "כוח מלא", goal: "כוח בסיסי בתרגילים מרוכבים עם משקל הגוף", warmup: warm(), cooldown: cool(),
      main: { title: "מעגל כוח", minutes: 30, items: [
        { name: "שכיבות סמיכה", how: "מלאות, קצב מבוקר.", sets: 4, reps: "12–15", rest: 60 },
        { name: "מתח או חתירה הפוכה", how: "אם אין מתח, חתירה מתחת לשולחן יציב.", sets: 4, reps: "5–8", rest: 90 },
        { name: "סקוואט בקפיצה קלה", how: "נחיתה רכה על כפות הרגליים.", sets: 3, reps: "10", rest: 60 },
        { name: "פלאנק", how: "גוף בקו ישר.", sets: 3, seconds: 60, rest: 45 } ] } },
    { id: "a3", title: "התאוששות פעילה", goal: "להתאושש ולהישאר בתנועה", warmup: warm(), cooldown: cool(),
      main: { title: "תנועה נעימה", minutes: 20, items: [
        { name: "הליכה או ריצה קלה מאוד", how: "קצב נוח, בלי מאמץ.", seconds: 1200, rest: 0 } ] } },
  ],
};

export const SAFETY = [
  "אלה תוכניות הכנה גופנית כלליות, לא תוכנית רשמית ולא סימולציית מיון.",
  "מתחילים בקלות ומתקדמים בהדרגה. כאב חד, סחרור או קוצר נשימה חריג: עוצרים.",
  "שותים מים, ומקפידים על שינה ועל ימי התאוששות בין האימונים.",
  "מומלץ להתייעץ עם רופא/ה לפני אימונים עצימים, ולהכיר את הקבוצה למדריך/ה או למורה לחינוך גופני. לבני נוער מתחת לגיל 18 זה חשוב במיוחד.",
];

/** The session for training number n (1-based) of a group; weeks add volume gradually and week 4 is lighter. */
export function sessionFor(level: FitLevel, n: number) {
  const list = PLANS[level];
  const tpl = list[(n - 1) % list.length];
  const week = Math.floor((n - 1) / list.length) + 1;
  const recovery = week % 4 === 0;
  const bonus = recovery ? -1 : week >= 3 ? 1 : 0;
  const scale = (b: Block): Block => ({
    ...b,
    items: b.items.map((e) => (e.sets ? { ...e, sets: Math.max(1, e.sets + (b === tpl.main ? bonus : 0)) } : e)),
  });
  const result = { ...tpl, warmup: scale(tpl.warmup), main: scale(tpl.main), cooldown: scale(tpl.cooldown), week, recovery };
  const minutes = result.warmup.minutes + result.main.minutes + result.cooldown.minutes;
  return { ...result, minutes };
}
