/**
 * Career Simulator content (PRD §5.5): interest areas → alternative
 * PREPARATION paths. These are ways to prepare during high school — not
 * enlistment tracks, and none guarantees any role. Programmes are described
 * generically on purpose (no specific named programmes or units).
 */
import type { ExperienceId, InterestId, SkillId, SubjectId, TaskCategory } from "@/lib/types";

export interface PrepStep {
  title: string;
  duration: string;
  category: TaskCategory;
}

export interface PrepPath {
  id: string;
  title: string;
  summary: string;
  style: "מסגרת לימודית" | "למידה עצמאית" | "פעילות מעשית" | "שילוב";
  commitment: string;
  /** 1–3: how much this path tends to develop each skill */
  develops: Partial<Record<SkillId, 1 | 2 | 3>>;
  fitsSubjects: SubjectId[];
  fitsExperience: ExperienceId[];
  pros: string[];
  considerations: string[];
  steps: PrepStep[];
}

export interface SimArea {
  id: string;
  title: string;
  description: string;
  icon: "search" | "shield" | "plane" | "heart" | "flag" | "puzzle";
  interests: InterestId[];
  paths: string[];
  relatedRoles: string[];
}

export const PATHS: Record<string, PrepPath> = {
  "cs-major": {
    id: "cs-major",
    title: "מגמת מדעי המחשב",
    summary: "לימוד מסודר של תכנות, אלגוריתמים ומבני נתונים במסגרת בית הספר.",
    style: "מסגרת לימודית",
    commitment: "חלק ממערכת השעות + שיעורי בית",
    develops: { logical: 3, problem_solving: 3, technical: 2, analytical: 2, self_learning: 1 },
    fitsSubjects: ["cs", "math"],
    fitsExperience: ["coding_projects", "competitions"],
    pros: ["בסיס תיאורטי חזק", "ליווי של מורה וקצב קבוע", "מוכר ומובנה"],
    considerations: ["תלוי בהיצע בבית הספר", "פחות גמישות בבחירת נושאים"],
    steps: [
      { title: "לברר עם היועץ/ת על שיבוץ למגמת מדעי המחשב", duration: "שבוע", category: "academics" },
      { title: "לתרגל אלגוריתמים בסיסיים מעבר לחומר", duration: "שעתיים בשבוע", category: "problem_solving" },
      { title: "לבנות פרויקט גמר או פרויקט צד מעניין", duration: "חודשיים", category: "technical" },
    ],
  },
  "self-taught": {
    id: "self-taught",
    title: "למידה עצמאית של תכנות",
    summary: "לימוד בקצב אישי דרך קורסים מקוונים ופרויקטים אישיים.",
    style: "למידה עצמאית",
    commitment: "3–5 שעות בשבוע, גמיש",
    develops: { self_learning: 3, technical: 3, problem_solving: 2, creativity: 2, logical: 2 },
    fitsSubjects: ["cs", "robotics"],
    fitsExperience: ["coding_projects", "tech_hobby"],
    pros: ["גמישות מלאה בזמן ובנושאים", "תיק עבודות אישי", "מפתח עצמאות"],
    considerations: ["דורש משמעת עצמית", "קל לדלג על יסודות"],
    steps: [
      { title: "להשלים קורס יסודות Python מקוון", duration: "4–6 שבועות", category: "technical" },
      { title: "לפתוח חשבון GitHub ולשמור בו את הפרויקטים", duration: "שעה", category: "technical" },
      { title: "לבנות 2 פרויקטים קטנים מאפס", duration: "חודש–חודשיים", category: "problem_solving" },
    ],
  },
  "cyber-program": {
    id: "cyber-program",
    title: "תוכנית העשרה בסייבר",
    summary: "השתתפות בתוכנית העשרה אחר הצהריים (בבית הספר, ברשות המקומית או בעמותה), אם זמינה באזורך.",
    style: "שילוב",
    commitment: "מפגש שבועי + תרגול בבית",
    develops: { technical: 3, problem_solving: 3, analytical: 2, teamwork: 2 },
    fitsSubjects: ["cs", "electronics"],
    fitsExperience: ["competitions", "coding_projects"],
    pros: ["חשיפה למגוון נושאים", "קבוצת עמיתים עם עניין דומה", "תרגול מעשי מודרך"],
    considerations: ["זמינות משתנה לפי אזור", "ייתכן תהליך קבלה לתוכנית"],
    steps: [
      { title: "לברר אילו תוכניות העשרה בסייבר קיימות באזור", duration: "שבוע", category: "role_research" },
      { title: "ללמוד יסודות רשתות ו-Linux", duration: "חודש", category: "technical" },
      { title: "להשתתף באתגר CTF למתחילים", duration: "סוף שבוע", category: "problem_solving" },
    ],
  },
  engineering: {
    id: "engineering",
    title: "מסלול הנדסי – פיזיקה ואלקטרוניקה",
    summary: "העמקה בפיזיקה, אלקטרוניקה או רובוטיקה, עם דגש על מערכות פיזיות וחומרה.",
    style: "שילוב",
    commitment: "מגמה + פרויקטים מעשיים",
    develops: { technical: 3, analytical: 3, logical: 2, problem_solving: 2, teamwork: 1 },
    fitsSubjects: ["physics", "electronics", "robotics", "math"],
    fitsExperience: ["robotics_team", "tech_hobby"],
    pros: ["הבנה של חומרה ומערכות", "שילוב תיאוריה ומעשה", "בסיס רחב להנדסה"],
    considerations: ["דורש מתמטיקה ברמה טובה", "פחות ממוקד תוכנה"],
    steps: [
      { title: "לבנות מעגל עם ערכת Arduino", duration: "3 שבועות", category: "technical" },
      { title: "להצטרף לקבוצת רובוטיקה או מייקרים", duration: "שנה", category: "teamwork" },
      { title: "לחזק פיזיקה ומתמטיקה בתרגול קבוע", duration: "שוטף", category: "academics" },
    ],
  },
  "ctf-self": {
    id: "ctf-self",
    title: "למידה עצמאית ותחרויות CTF",
    summary: "תרגול אבטחת מידע בפלטפורמות לימוד חוקיות והשתתפות בתחרויות.",
    style: "למידה עצמאית",
    commitment: "2–4 שעות בשבוע",
    develops: { problem_solving: 3, self_learning: 3, technical: 3, creativity: 2 },
    fitsSubjects: ["cs"],
    fitsExperience: ["competitions", "coding_projects"],
    pros: ["מאתגר ומהנה", "מפתח חשיבה יצירתית", "אפשר להתחיל מיד"],
    considerations: ["חובה לתרגל רק בסביבות מורשות", "עקומת למידה תלולה בהתחלה"],
    steps: [
      { title: "להירשם לפלטפורמת תרגול CTF למתחילים", duration: "שעה", category: "technical" },
      { title: "לפתור 10 אתגרים ולתעד את הפתרונות", duration: "חודש", category: "problem_solving" },
      { title: "להשתתף בתחרות CTF קבוצתית", duration: "סוף שבוע", category: "teamwork" },
    ],
  },
  networking: {
    id: "networking",
    title: "רשתות ותשתיות מחשוב",
    summary: "התמקדות באיך מחשבים ורשתות עובדים: חומרה, מערכות הפעלה ותקשורת.",
    style: "שילוב",
    commitment: "2–3 שעות בשבוע",
    develops: { technical: 3, problem_solving: 2, analytical: 2, self_learning: 2 },
    fitsSubjects: ["cs", "electronics"],
    fitsExperience: ["tech_hobby"],
    pros: ["ידע מעשי ושימושי", "מבוא טוב לסייבר"],
    considerations: ["פחות פיתוח תוכנה"],
    steps: [
      { title: "ללמוד מודל רשת בסיסי (כתובות, נתבים, פרוטוקולים)", duration: "3 שבועות", category: "technical" },
      { title: "להקים רשת ביתית קטנה או סביבה וירטואלית", duration: "שבועיים", category: "technical" },
    ],
  },
  "physics-math": {
    id: "physics-math",
    title: "העמקה בפיזיקה ומתמטיקה",
    summary: "חיזוק היסודות המדעיים שעומדים מאחורי טיסה, ניווט ומערכות.",
    style: "מסגרת לימודית",
    commitment: "מגמה + תרגול נוסף",
    develops: { logical: 3, analytical: 3, problem_solving: 2 },
    fitsSubjects: ["physics", "math"],
    fitsExperience: ["competitions"],
    pros: ["בסיס חזק לתחומים טכניים", "מפתח חשיבה כמותית"],
    considerations: ["דורש התמדה", "פחות התנסות מעשית"],
    steps: [
      { title: "לתרגל בעיות פיזיקה מעבר לחומר הנלמד", duration: "שעתיים בשבוע", category: "academics" },
      { title: "להשתתף באולימפיאדה או תחרות מדעית", duration: "לפי מועד", category: "problem_solving" },
    ],
  },
  "flight-hobby": {
    id: "flight-hobby",
    title: "תחביב תעופה",
    summary: "סימולטורי טיסה ביתיים, בניית דגמים או רחפנים, וחוג תעופה אם יש באזור.",
    style: "פעילות מעשית",
    commitment: "1–3 שעות בשבוע",
    develops: { technical: 2, problem_solving: 2, self_learning: 2, creativity: 1 },
    fitsSubjects: ["physics"],
    fitsExperience: ["tech_hobby"],
    pros: ["חיבור רגשי לתחום", "היכרות עם מושגי תעופה"],
    considerations: ["סימולטור אינו מכשיר לטיסה אמיתית", "עלות ציוד משתנה"],
    steps: [
      { title: "ללמוד עקרונות טיסה בסיסיים (עילוי, גרר, דחף)", duration: "שבועיים", category: "technical" },
      { title: "לנסות סימולטור טיסה ולתרגל מושגי ניווט", duration: "חודש", category: "technical" },
    ],
  },
  technical: {
    id: "technical",
    title: "מסלול טכני – מכונאות ואלקטרוניקה",
    summary: "עבודה בידיים עם מכשירים, מנועים ומערכות — תיקון, הרכבה והבנה.",
    style: "פעילות מעשית",
    commitment: "פרויקטים לאורך השנה",
    develops: { technical: 3, problem_solving: 2, teamwork: 1 },
    fitsSubjects: ["electronics", "robotics"],
    fitsExperience: ["tech_hobby", "robotics_team"],
    pros: ["מיומנות מעשית מוחשית", "סיפוק מיידי מבנייה ותיקון"],
    considerations: ["דורש סבלנות ודיוק", "חשוב לעבוד בבטיחות"],
    steps: [
      { title: "לפרק ולהרכיב מכשיר ישן", duration: "שבועיים", category: "technical" },
      { title: "לעבוד על פרויקט אלקטרוניקה עם חיישנים", duration: "חודש", category: "technical" },
    ],
  },
  "bio-major": {
    id: "bio-major",
    title: "מגמת ביולוגיה או כימיה",
    summary: "העמקה במדעי החיים — גוף האדם, בריאות ותהליכים ביולוגיים.",
    style: "מסגרת לימודית",
    commitment: "חלק ממערכת השעות",
    develops: { analytical: 2, logical: 2, self_learning: 2 },
    fitsSubjects: ["biology", "chemistry"],
    fitsExperience: ["first_aid_volunteering"],
    pros: ["בסיס מדעי לתחומי בריאות", "מסגרת מסודרת"],
    considerations: ["פחות התנסות מעשית בטיפול"],
    steps: [
      { title: "לקרוא על מערכות הגוף ועזרה ראשונה בסיסית", duration: "חודש", category: "academics" },
    ],
  },
  "first-aid": {
    id: "first-aid",
    title: "עזרה ראשונה והתנדבות",
    summary: "קורס עזרה ראשונה מוכר והתנדבות בארגון הצלה או רפואה.",
    style: "פעילות מעשית",
    commitment: "קורס + משמרות התנדבות",
    develops: { communication: 2, teamwork: 3, problem_solving: 2, leadership: 1 },
    fitsSubjects: ["biology"],
    fitsExperience: ["first_aid_volunteering"],
    pros: ["התנסות אמיתית עם אנשים", "פיתוח קור רוח ואחריות"],
    considerations: ["חשיפה למצבים רגישים", "דורש מחויבות לאורך זמן"],
    steps: [
      { title: "להשלים קורס עזרה ראשונה מוכר", duration: "לפי הקורס", category: "teamwork" },
      { title: "להתנדב באופן קבוע בארגון הצלה או רפואה", duration: "משמרת שבועית", category: "communication" },
    ],
  },
  "team-sport": {
    id: "team-sport",
    title: "ספורט קבוצתי ואתגרי שטח",
    summary: "קבוצת ספורט, טיולים ואתגרים פיזיים שמחייבים עבודה בצוות.",
    style: "פעילות מעשית",
    commitment: "2–4 אימונים בשבוע",
    develops: { teamwork: 3, leadership: 2, communication: 1 },
    fitsSubjects: [],
    fitsExperience: ["sports_team"],
    pros: ["כושר ובריאות", "עבודת צוות תחת לחץ"],
    considerations: ["חשוב להתאמן בהדרגה ובבטיחות"],
    steps: [
      { title: "להצטרף לקבוצת ספורט או חוג פעיל", duration: "שנה", category: "fitness" },
      { title: "לבנות שגרת כושר הדרגתית ובטוחה", duration: "3 פעמים בשבוע", category: "fitness" },
    ],
  },
  "youth-leadership": {
    id: "youth-leadership",
    title: "הדרכה בתנועת נוער",
    summary: "הובלת קבוצת חניכים, תכנון פעולות ולקיחת אחריות על אחרים.",
    style: "פעילות מעשית",
    commitment: "פעולה שבועית + הכנה",
    develops: { leadership: 3, communication: 3, teamwork: 2, creativity: 2 },
    fitsSubjects: [],
    fitsExperience: ["youth_leadership", "tutoring"],
    pros: ["ניסיון אמיתי בהובלה", "פיתוח ביטחון עצמי"],
    considerations: ["דורש זמן ומחויבות קבועים"],
    steps: [
      { title: "לקחת תפקיד הדרכה או אחריות בתנועה", duration: "שנה", category: "leadership" },
      { title: "לתכנן ולהעביר פעולה ולבקש משוב", duration: "שבועיים", category: "communication" },
    ],
  },
  community: {
    id: "community",
    title: "מעורבות חברתית והתנדבות",
    summary: "התנדבות קבועה בקהילה, מועצת תלמידים או חונכות.",
    style: "פעילות מעשית",
    commitment: "1–3 שעות בשבוע",
    develops: { communication: 3, teamwork: 2, leadership: 2 },
    fitsSubjects: [],
    fitsExperience: ["tutoring", "youth_leadership"],
    pros: ["השפעה אמיתית על אחרים", "מפתח אמפתיה והקשבה"],
    considerations: ["חשוב לבחור תחום שבאמת מעניין"],
    steps: [{ title: "להתנדב באופן קבוע בקהילה", duration: "שעתיים בשבוע", category: "communication" }],
  },
  humanities: {
    id: "humanities",
    title: "מדעי החברה, היסטוריה ואקטואליה",
    summary: "קריאה, ניתוח וכתיבה על חברה, אזור ותהליכים — מפתח חשיבה ביקורתית.",
    style: "שילוב",
    commitment: "קריאה שבועית + כתיבה",
    develops: { analytical: 3, communication: 2, self_learning: 2, creativity: 1 },
    fitsSubjects: ["other"],
    fitsExperience: [],
    pros: ["מפתח הבנה רחבה", "כתיבה וניתוח טובים"],
    considerations: ["פחות טכני"],
    steps: [
      { title: "לעקוב אחר נושא אקטואלי ממספר מקורות ולכתוב הערכה", duration: "חודש", category: "analytical" },
    ],
  },
  languages: {
    id: "languages",
    title: "שפות – ערבית ושפות נוספות",
    summary: "העמקה בשפה נוספת: אוצר מילים, הבנת הנשמע ותרבות.",
    style: "שילוב",
    commitment: "15–30 דק׳ ביום",
    develops: { self_learning: 3, analytical: 2, communication: 2 },
    fitsSubjects: ["other"],
    fitsExperience: [],
    pros: ["מיומנות ייחודית לאורך החיים", "אפשר להתחיל בכל גיל"],
    considerations: ["דורש התמדה יומיומית"],
    steps: [
      { title: "לתרגל שפה נוספת באפליקציה או בשיעור באופן יומי", duration: "שוטף", category: "self_learning" },
    ],
  },
  data: {
    id: "data",
    title: "ניתוח נתונים",
    summary: "עבודה עם גיליונות, גרפים ומעט תכנות כדי להפיק תובנות מנתונים.",
    style: "למידה עצמאית",
    commitment: "2 שעות בשבוע",
    develops: { analytical: 3, logical: 2, technical: 2, self_learning: 2 },
    fitsSubjects: ["math", "cs"],
    fitsExperience: ["coding_projects"],
    pros: ["שימושי כמעט בכל תחום", "תוצרים שקל להציג"],
    considerations: ["דורש נוחות עם מספרים"],
    steps: [
      { title: "פרויקט נתונים קטן בגיליון אלקטרוני", duration: "שבועיים", category: "analytical" },
      { title: "ללמוד ניתוח נתונים בסיסי ב-Python", duration: "חודש", category: "technical" },
    ],
  },
};

export const AREAS: SimArea[] = [
  {
    id: "tech-intel",
    title: "מודיעין טכנולוגי",
    description: "שילוב של טכנולוגיה, תכנות וחשיבה מחקרית.",
    icon: "search",
    interests: ["intelligence", "programming", "tech_engineering"],
    paths: ["cs-major", "self-taught", "cyber-program", "engineering"],
    relatedRoles: ["tech-intel", "software-developer", "data-analyst", "security-researcher", "electronics-tech"],
  },
  {
    id: "cyber",
    title: "סייבר ואבטחת מידע",
    description: "הגנה על מערכות, זיהוי איומים וחקירת חולשות.",
    icon: "shield",
    interests: ["cyber", "programming"],
    paths: ["cs-major", "ctf-self", "networking", "cyber-program"],
    relatedRoles: ["cyber-defense", "security-researcher", "it-systems", "software-developer"],
  },
  {
    id: "aviation",
    title: "תעופה",
    description: "עולמות הטיסה, הבקרה והתחזוקה של כלי טיס.",
    icon: "plane",
    interests: ["aviation", "tech_engineering"],
    paths: ["physics-math", "flight-hobby", "technical"],
    relatedRoles: ["pilot", "air-traffic", "uav-operator", "aircraft-tech"],
  },
  {
    id: "medicine",
    title: "רפואה ובריאות",
    description: "טיפול באנשים, עזרה ראשונה ועבודה בצוות רפואי.",
    icon: "heart",
    interests: ["medicine", "people"],
    paths: ["bio-major", "first-aid", "team-sport"],
    relatedRoles: ["combat-medic", "clinic-medic"],
  },
  {
    id: "leadership",
    title: "פיקוד, הדרכה ומנהיגות",
    description: "הובלת אנשים, הדרכה וקבלת אחריות.",
    icon: "flag",
    interests: ["leadership", "people", "field"],
    paths: ["youth-leadership", "team-sport", "community"],
    relatedRoles: ["squad-commander", "officer-track", "education-nco", "fitness-instructor"],
  },
  {
    id: "research",
    title: "מחקר וניתוח",
    description: "איסוף מידע, הבנת הקשרים והסקת מסקנות.",
    icon: "puzzle",
    interests: ["intelligence", "strategy"],
    paths: ["humanities", "languages", "data"],
    relatedRoles: ["intel-research", "language-intel", "data-analyst", "observer"],
  },
];
