/**
 * Sample role catalogue for PIVOT.
 *
 * IMPORTANT: All content here is illustrative demo content written for PIVOT
 * (`verification_status: "sample"`). It describes the general nature of each
 * kind of work in cautious, generic terms only. It intentionally contains NO
 * admission criteria, profiles, score thresholds, service/course lengths,
 * sorting days or unit names. Eligibility and selection information is always
 * left unverified and empty — users are referred to the official site.
 */
import type {
  ExperienceId,
  InterestId,
  MilitaryRole,
  RoleCategoryId,
  ServicePrefId,
  SkillId,
  SubjectId,
} from "@/lib/types";
import { OFFICIAL_REFERENCE } from "@/lib/data/taxonomy";

interface RoleContent {
  id: string;
  title: string;
  category: RoleCategoryId;
  summary: string;
  description: string;
  responsibilities: string[];
  interests: InterestId[];
  relevant_subjects: SubjectId[];
  required_skills: Partial<Record<SkillId, 1 | 2 | 3>>;
  environments: ServicePrefId[];
  experience: ExperienceId[];
  physicallyDemanding: boolean;
  mathHeavy: boolean;
  englishHeavy: boolean;
  prepTips: string[];
}

/** Wraps generic role content with the fixed, honest "sample / unverified" metadata. */
function sampleRole(content: RoleContent): MilitaryRole {
  return {
    ...content,
    eligibility_information: { status: "unverified", items: [], checkedAt: null },
    selection_process: { status: "unverified", items: [], checkedAt: null },
    sources: [
      {
        name: OFFICIAL_REFERENCE.name,
        url: OFFICIAL_REFERENCE.url,
        kind: "official_reference",
      },
    ],
    verification_status: "sample",
    confidence: "low",
    last_verified_at: null,
  };
}

export const ROLES: MilitaryRole[] = [
  // ---------- Tech ----------
  sampleRole({
    id: "software-developer",
    title: "מפתח/ת תוכנה",
    category: "tech",
    summary: "תפקיד שעוסק בדרך כלל בכתיבה, בדיקה ותחזוקה של מערכות תוכנה.",
    description:
      "מפתחי ומפתחות תוכנה עובדים בדרך כלל בצוות על בניית מערכות ממוחשבות, מתכנון ועד הטמעה. העבודה עשויה לכלול כתיבת קוד, בדיקות, תיקון תקלות ושיפור מערכות קיימות. זהו תפקיד שמשלב חשיבה לוגית, למידה מתמשכת ועבודה משותפת עם אחרים.",
    responsibilities: [
      "כתיבת קוד ופיתוח רכיבי תוכנה",
      "בדיקה ואיתור תקלות במערכות",
      "עבודה בצוות על תכנון פתרונות",
      "תחזוקה ושיפור של מערכות קיימות",
    ],
    interests: ["programming", "tech_engineering", "strategy"],
    relevant_subjects: ["cs", "math", "robotics"],
    required_skills: {
      logical: 3,
      problem_solving: 3,
      self_learning: 3,
      technical: 2,
      teamwork: 2,
      creativity: 1,
    },
    environments: ["tech_office"],
    experience: ["coding_projects", "competitions", "robotics_team"],
    physicallyDemanding: false,
    mathHeavy: true,
    englishHeavy: true,
    prepTips: [
      "אפשר להתחיל ללמוד שפת תכנות כמו Python דרך קורסים חינמיים ברשת",
      "כדאי לבנות פרויקט אישי קטן (אתר, משחק או בוט) ולשתף אותו ב-GitHub",
      "מומלץ לתרגל קריאת תיעוד טכני ומדריכים באנגלית",
      "השתתפות בתחרויות תכנות או האקתונים יכולה לחזק ניסיון ועבודת צוות",
    ],
  }),
  sampleRole({
    id: "data-analyst",
    title: "אנליסט/ית נתונים",
    category: "tech",
    summary: "תפקיד שעוסק בדרך כלל באיסוף, עיבוד וניתוח נתונים לצורך קבלת החלטות.",
    description:
      "אנליסטים ואנליסטיות נתונים עובדים בדרך כלל עם מאגרי מידע גדולים כדי לזהות מגמות ודפוסים. העבודה עשויה לכלול כתיבת שאילתות, בניית דוחות והצגת ממצאים בצורה ברורה. התפקיד משלב חשיבה כמותית עם יכולת להסביר מסקנות לאחרים.",
    responsibilities: [
      "איסוף ועיבוד נתונים ממקורות שונים",
      "ניתוח מגמות וזיהוי דפוסים",
      "הכנת דוחות ותצוגות חזותיות",
      "הצגת ממצאים ומסקנות לגורמים שונים",
    ],
    interests: ["strategy", "programming", "intelligence"],
    relevant_subjects: ["math", "cs"],
    required_skills: {
      analytical: 3,
      logical: 3,
      communication: 2,
      technical: 2,
      self_learning: 2,
    },
    environments: ["tech_office", "intel_research"],
    experience: ["coding_projects", "competitions"],
    physicallyDemanding: false,
    mathHeavy: true,
    englishHeavy: true,
    prepTips: [
      "כדאי לתרגל עבודה עם גיליונות אלקטרוניים כמו Excel או Google Sheets",
      "אפשר ללמוד יסודות של SQL או ספריות ניתוח נתונים ב-Python",
      "מומלץ לנסות לנתח מאגר נתונים פתוח בנושא שמעניין אותך ולהציג את המסקנות",
      "העמקה בסטטיסטיקה ובהסתברות יכולה לעזור מאוד",
    ],
  }),
  sampleRole({
    id: "it-systems",
    title: "מנהל/ת מערכות מחשוב ותקשוב",
    category: "tech",
    summary: "תפקיד שעוסק בדרך כלל בהפעלה, תחזוקה ותמיכה של מערכות מחשוב ורשתות.",
    description:
      "מנהלי ומנהלות מערכות אחראים בדרך כלל על כך שמחשבים, שרתים ורשתות יפעלו באופן תקין. העבודה עשויה לכלול התקנות, הגדרות, פתרון תקלות ותמיכה במשתמשים. זהו תפקיד טכני שדורש סדר, סבלנות ויכולת ללמוד מערכות חדשות.",
    responsibilities: [
      "התקנה והגדרה של מחשבים, שרתים ורשתות",
      "איתור ופתרון תקלות טכניות",
      "מתן תמיכה למשתמשים",
      "שמירה על זמינות ותקינות המערכות",
    ],
    interests: ["tech_engineering", "programming", "cyber"],
    relevant_subjects: ["cs", "electronics"],
    required_skills: {
      technical: 3,
      problem_solving: 3,
      communication: 2,
      self_learning: 2,
      teamwork: 1,
    },
    environments: ["tech_office"],
    experience: ["tech_hobby", "coding_projects"],
    physicallyDemanding: false,
    mathHeavy: false,
    englishHeavy: true,
    prepTips: [
      "אפשר להתנסות בהתקנה והגדרה של מערכת הפעלה כמו Linux על מחשב ישן או מכונה וירטואלית",
      "כדאי ללמוד יסודות של רשתות מחשבים דרך סרטונים וקורסים חינמיים",
      "מומלץ להציע עזרה טכנית למשפחה, לחברים או לבית הספר",
      "קריאת מדריכים ופורומים טכניים באנגלית יכולה לחזק את היכולת ללמוד לבד",
    ],
  }),

  // ---------- Cyber ----------
  sampleRole({
    id: "cyber-defense",
    title: "מגן/ת סייבר – ניטור ותגובה",
    category: "cyber",
    summary: "תפקיד שעוסק בדרך כלל בניטור מערכות, זיהוי איומים ותגובה לאירועי אבטחה.",
    description:
      "מגיני ומגינות סייבר עוקבים בדרך כלל אחרי פעילות ברשתות ובמערכות כדי לזהות פעילות חשודה. העבודה עשויה לכלול ניתוח התראות, חקירת אירועים ותיאום תגובה מהירה. התפקיד משלב ערנות, חשיבה אנליטית ועבודת צוות תחת לחץ.",
    responsibilities: [
      "ניטור רשתות ומערכות לאיתור פעילות חריגה",
      "ניתוח התראות ואירועי אבטחה",
      "השתתפות בתגובה לאירועים ובהכלתם",
      "תיעוד אירועים והפקת לקחים",
    ],
    interests: ["cyber", "programming", "strategy"],
    relevant_subjects: ["cs", "math"],
    required_skills: {
      analytical: 3,
      technical: 3,
      problem_solving: 2,
      teamwork: 2,
      self_learning: 2,
    },
    environments: ["tech_office"],
    experience: ["coding_projects", "competitions", "tech_hobby"],
    physicallyDemanding: false,
    mathHeavy: false,
    englishHeavy: true,
    prepTips: [
      "אפשר ללמוד יסודות של רשתות ומערכות הפעלה, כולל עבודה בשורת הפקודה של Linux",
      "כדאי לנסות אתגרי CTF למתחילים באתרים ייעודיים",
      "מומלץ לעקוב אחרי חדשות אבטחת מידע ובלוגים מקצועיים באנגלית",
      "לימוד שפת סקריפטים כמו Python יכול לעזור באוטומציה של משימות",
    ],
  }),
  sampleRole({
    id: "security-researcher",
    title: "חוקר/ת אבטחת מידע",
    category: "cyber",
    summary: "תפקיד שעוסק בדרך כלל במחקר מעמיק של מערכות ותוכנות כדי להבין חולשות ואיומים.",
    description:
      "חוקרי וחוקרות אבטחת מידע בוחנים בדרך כלל לעומק איך מערכות ותוכנות עובדות ואיפה הן עלולות להיות פגיעות. העבודה עשויה לכלול ניתוח קוד, הנדסה לאחור וכתיבת כלים ייעודיים. זהו תפקיד שדורש סקרנות, התמדה ויכולת ללמוד נושאים טכניים מורכבים באופן עצמאי.",
    responsibilities: [
      "מחקר וניתוח של מערכות ותוכנות",
      "זיהוי חולשות אבטחה והבנת השלכותיהן",
      "פיתוח כלים לתמיכה במחקר",
      "כתיבת ממצאים והעברת ידע לצוות",
    ],
    interests: ["cyber", "programming", "tech_engineering", "strategy"],
    relevant_subjects: ["cs", "math", "electronics"],
    required_skills: {
      problem_solving: 3,
      self_learning: 3,
      logical: 3,
      technical: 3,
      creativity: 2,
    },
    environments: ["tech_office", "intel_research"],
    experience: ["coding_projects", "competitions", "tech_hobby"],
    physicallyDemanding: false,
    mathHeavy: true,
    englishHeavy: true,
    prepTips: [
      "כדאי ללמוד שפת תכנות ולהעמיק בהבנה של איך מחשב עובד מבפנים",
      "אפשר להשתתף באתגרי CTF ולקרוא פתרונות (writeups) של אחרים",
      "מומלץ להתנסות ב-Linux ובכלים טכניים בסביבה ביתית ובטוחה בלבד",
      "קריאת מאמרים טכניים באנגלית יכולה לפתח את יכולת המחקר העצמאי",
    ],
  }),

  // ---------- Intelligence ----------
  sampleRole({
    id: "intel-research",
    title: "חוקר/ת מודיעין",
    category: "intelligence",
    summary: "תפקיד שעוסק בדרך כלל באיסוף מידע ממקורות שונים, ניתוחו וגיבוש תמונת מצב.",
    description:
      "חוקרי וחוקרות מודיעין מחברים בדרך כלל פיסות מידע רבות לכדי תמונה הגיונית ומסקנות. העבודה עשויה לכלול קריאה מרובה, ניתוח, כתיבה והצגת הערכות בפני אחרים. התפקיד משלב סקרנות, חשיבה ביקורתית ויכולת ביטוי בכתב ובעל פה.",
    responsibilities: [
      "איסוף וקריאה של מידע ממקורות מגוונים",
      "ניתוח מידע וגיבוש הערכות",
      "כתיבת סיכומים ותוצרים מחקריים",
      "הצגת מסקנות וקיום דיונים מקצועיים",
    ],
    interests: ["intelligence", "strategy", "people"],
    relevant_subjects: ["other"],
    required_skills: {
      analytical: 3,
      communication: 3,
      logical: 2,
      self_learning: 2,
      teamwork: 1,
    },
    environments: ["intel_research"],
    experience: ["competitions", "tutoring"],
    physicallyDemanding: false,
    mathHeavy: false,
    englishHeavy: true,
    prepTips: [
      "כדאי לקרוא באופן קבוע חדשות ותחקירים ממקורות מגוונים, גם באנגלית",
      "אפשר לתרגל כתיבת סיכום קצר וממוקד של כתבה או מאמר",
      "מומלץ להשתתף בחוג דיבייט או במודל או״ם כדי לחזק טיעון והצגה",
      "העמקה בהיסטוריה ובמדעי החברה יכולה לעזור בהבנת הקשרים רחבים",
    ],
  }),
  sampleRole({
    id: "tech-intel",
    title: "איש/אשת מודיעין טכנולוגי",
    category: "intelligence",
    summary: "תפקיד שמשלב בדרך כלל עבודה מודיעינית עם הבנה של מערכות וטכנולוגיות.",
    description:
      "תפקידי מודיעין טכנולוגי עוסקים בדרך כלל בניתוח מידע בעל אופי טכני והבנת אופן פעולתן של מערכות. העבודה עשויה לכלול מחקר, עבודה עם כלים ממוחשבים ושיתוף פעולה עם אנשי תוכן וטכנולוגיה. התפקיד מתאים למי שנהנה לחבר בין חשיבה אנליטית לטכנולוגיה.",
    responsibilities: [
      "ניתוח מידע בעל אופי טכנולוגי",
      "מחקר של מערכות וטכנולוגיות",
      "עבודה עם כלים ממוחשבים לעיבוד מידע",
      "כתיבת ממצאים והעברתם לגורמים רלוונטיים",
    ],
    interests: ["intelligence", "tech_engineering", "programming", "cyber"],
    relevant_subjects: ["cs", "physics", "electronics", "math"],
    required_skills: {
      analytical: 3,
      technical: 3,
      logical: 2,
      self_learning: 2,
      communication: 1,
    },
    environments: ["intel_research", "tech_office"],
    experience: ["coding_projects", "tech_hobby", "competitions"],
    physicallyDemanding: false,
    mathHeavy: true,
    englishHeavy: true,
    prepTips: [
      "כדאי לעקוב אחרי חדשות טכנולוגיה ולנסות להבין איך מערכות שונות עובדות",
      "אפשר ללמוד יסודות תכנות כמו Python כדי לעבד מידע בעצמך",
      "מומלץ לקרוא מאמרים ומקורות טכניים באנגלית",
      "פרויקט אישי שמשלב מחקר וטכנולוגיה יכול לחזק את שני התחומים",
    ],
  }),
  sampleRole({
    id: "language-intel",
    title: "מודיעין שפות",
    category: "intelligence",
    summary: "תפקיד שעוסק בדרך כלל בעבודה עם תכנים בשפות זרות לצורך הבנה וניתוח.",
    description:
      "תפקידי מודיעין שפות כוללים בדרך כלל האזנה, קריאה ותרגום של תכנים בשפה זרה. העבודה עשויה לכלול הבנת ניואנסים תרבותיים, ריכוז לאורך זמן וכתיבה מדויקת. התפקיד מתאים למי שאוהב שפות, תרבויות ועבודה קפדנית.",
    responsibilities: [
      "האזנה וקריאה של תכנים בשפה זרה",
      "תרגום ותמלול מדויק",
      "הבנת הקשרים תרבותיים ולשוניים",
      "העברת מידע לגורמי מחקר וניתוח",
    ],
    interests: ["intelligence", "people", "other"],
    relevant_subjects: ["other"],
    required_skills: {
      self_learning: 3,
      analytical: 2,
      communication: 2,
      logical: 1,
      teamwork: 1,
    },
    environments: ["intel_research"],
    experience: ["tutoring", "competitions"],
    physicallyDemanding: false,
    mathHeavy: false,
    englishHeavy: false,
    prepTips: [
      "אם יש לך עניין, כדאי ללמוד ערבית או שפה זרה נוספת בבית הספר או באופן עצמאי",
      "אפשר לחשוף את עצמך לשפה דרך סרטים, מוזיקה, פודקאסטים וחדשות",
      "מומלץ לתרגל תרגום קצר של טקסטים ולבדוק את הדיוק",
      "היכרות עם ההיסטוריה והתרבות של אזורים שונים יכולה להעמיק את ההבנה",
    ],
  }),
  sampleRole({
    id: "observer",
    title: "תצפיתן/ית",
    category: "intelligence",
    summary: "תפקיד שעוסק בדרך כלל במעקב רציף אחר אזור מסוים ודיווח על שינויים.",
    description:
      "תצפיתנים ותצפיתניות עוקבים בדרך כלל אחר שטח באמצעות אמצעים טכנולוגיים ומדווחים בזמן אמת. העבודה עשויה לכלול משמרות, ריכוז גבוה לאורך זמן ותקשורת מהירה ומדויקת עם כוחות אחרים. התפקיד דורש ערנות, אחריות ושיקול דעת.",
    responsibilities: [
      "מעקב רציף אחר אזור מוגדר",
      "זיהוי שינויים ופעילות חריגה",
      "דיווח מהיר ומדויק בזמן אמת",
      "תפעול אמצעי תצפית טכנולוגיים",
    ],
    interests: ["intelligence", "field", "strategy"],
    relevant_subjects: [],
    required_skills: {
      analytical: 2,
      communication: 3,
      teamwork: 2,
      technical: 1,
      problem_solving: 2,
    },
    environments: ["intel_research", "field"],
    experience: ["sports_team", "youth_leadership"],
    physicallyDemanding: false,
    mathHeavy: false,
    englishHeavy: false,
    prepTips: [
      "אפשר לתרגל ריכוז לאורך זמן, למשל באמצעות קריאה ממושכת או משחקי זיכרון",
      "כדאי לתרגל דיווח קצר וברור של מה שראית, בעל פה ובכתב",
      "מומלץ לפתח הרגלי שינה ושגרה מסודרים",
      "פעילות בתנועת נוער או בצוות יכולה לחזק אחריות ועבודה משותפת",
    ],
  }),

  // ---------- Engineering ----------
  sampleRole({
    id: "electronics-tech",
    title: "טכנאי/ת אלקטרוניקה",
    category: "engineering",
    summary: "תפקיד שעוסק בדרך כלל בבדיקה, תיקון ותחזוקה של מערכות ורכיבים אלקטרוניים.",
    description:
      "טכנאי וטכנאיות אלקטרוניקה עובדים בדרך כלל עם מעגלים, מכשירי מדידה ומערכות אלקטרוניות. העבודה עשויה לכלול איתור תקלות, החלפת רכיבים וביצוע בדיקות תקינות. התפקיד מתאים למי שנהנה מעבודה מעשית ומהבנה של איך דברים עובדים.",
    responsibilities: [
      "בדיקה ואיתור תקלות במערכות אלקטרוניות",
      "תיקון והחלפה של רכיבים",
      "עבודה עם מכשירי מדידה",
      "ביצוע תחזוקה שוטפת ותיעוד",
    ],
    interests: ["tech_engineering", "strategy"],
    relevant_subjects: ["electronics", "physics", "robotics"],
    required_skills: {
      technical: 3,
      problem_solving: 3,
      logical: 2,
      self_learning: 2,
      teamwork: 1,
    },
    environments: ["tech_office"],
    experience: ["tech_hobby", "robotics_team"],
    physicallyDemanding: false,
    mathHeavy: true,
    englishHeavy: false,
    prepTips: [
      "אפשר להתנסות בפרויקטים פשוטים עם Arduino או ערכות אלקטרוניקה למתחילים",
      "כדאי ללמוד יסודות של חשמל ומעגלים דרך סרטונים או בשיעורי פיזיקה",
      "מומלץ להצטרף לקבוצת רובוטיקה או למועדון מייקרים",
      "ניסיון בתיקון מכשירים פשוטים בבית (בזהירות) יכול לפתח חשיבה טכנית",
    ],
  }),
  sampleRole({
    id: "comms-tech",
    title: "טכנאי/ת תקשורת ומערכות קשר",
    category: "engineering",
    summary: "תפקיד שעוסק בדרך כלל בהתקנה, הפעלה ותחזוקה של מערכות קשר ותקשורת.",
    description:
      "טכנאי וטכנאיות תקשורת אחראים בדרך כלל על כך שמערכות הקשר יפעלו באופן אמין. העבודה עשויה לכלול התקנת ציוד, פתרון תקלות ועבודה הן במעבדה והן בשטח. התפקיד משלב הבנה טכנית עם עבודה מעשית וגמישות.",
    responsibilities: [
      "התקנה והגדרה של מערכות קשר",
      "איתור ותיקון תקלות בציוד תקשורת",
      "תחזוקה שוטפת של ציוד",
      "תמיכה טכנית ביחידות ובמשתמשים",
    ],
    interests: ["tech_engineering", "field"],
    relevant_subjects: ["electronics", "physics", "cs"],
    required_skills: {
      technical: 3,
      problem_solving: 3,
      teamwork: 2,
      communication: 1,
      self_learning: 2,
    },
    environments: ["tech_office", "field"],
    experience: ["tech_hobby", "robotics_team"],
    physicallyDemanding: false,
    mathHeavy: false,
    englishHeavy: false,
    prepTips: [
      "כדאי ללמוד יסודות של גלי רדיו ותקשורת דרך שיעורי פיזיקה או סרטונים",
      "אפשר להתנסות בפרויקטים של אלקטרוניקה או רשתות ביתיות",
      "מומלץ להצטרף לחוג רובוטיקה, מייקרים או רדיו חובבים",
      "תרגול פתרון תקלות טכניות בבית יכול לחזק סבלנות וחשיבה שיטתית",
    ],
  }),

  // ---------- Air force ----------
  sampleRole({
    id: "aircraft-tech",
    title: "טכנאי/ת מטוסים",
    category: "airforce",
    summary: "תפקיד שעוסק בדרך כלל בתחזוקה, בדיקה ותיקון של כלי טיס ומערכותיהם.",
    description:
      "טכנאי וטכנאיות מטוסים עובדים בדרך כלל על בדיקות ותחזוקה של מערכות מכניות, חשמליות והידראוליות. העבודה עשויה לכלול עבודה לפי נהלים מדויקים, עבודת צוות ואחריות גבוהה לבטיחות. התפקיד מתאים למי שאוהב עבודה מעשית ודיוק.",
    responsibilities: [
      "ביצוע בדיקות ותחזוקה לכלי טיס",
      "איתור ותיקון תקלות במערכות שונות",
      "עבודה לפי נהלים ורשימות תיוג",
      "תיעוד העבודה והקפדה על בטיחות",
    ],
    interests: ["aviation", "tech_engineering"],
    relevant_subjects: ["physics", "electronics", "robotics"],
    required_skills: {
      technical: 3,
      teamwork: 2,
      problem_solving: 2,
      logical: 2,
      self_learning: 1,
    },
    environments: ["tech_office", "field"],
    experience: ["tech_hobby", "robotics_team"],
    physicallyDemanding: true,
    mathHeavy: false,
    englishHeavy: true,
    prepTips: [
      "אפשר לבנות דגמים, להרכיב רחפן או להתנסות במכונאות בסיסית",
      "כדאי ללמוד יסודות של מכניקה וחשמל בשיעורי פיזיקה",
      "מומלץ לתרגל קריאת הוראות ומדריכים טכניים באנגלית",
      "חוג רובוטיקה או מייקרים יכול לחזק עבודת צוות ועבודה מעשית",
    ],
  }),
  sampleRole({
    id: "pilot",
    title: "טייס/ת",
    category: "airforce",
    summary: "תפקיד שעוסק בדרך כלל בהטסת כלי טיס וביצוע משימות אוויריות.",
    description:
      "טייסים וטייסות מטיסים בדרך כלל כלי טיס ומקבלים החלטות מהירות בסביבה מורכבת. העבודה עשויה לכלול תכנון משימות, עבודה עם מערכות מתקדמות ושיתוף פעולה הדוק עם צוות. התפקיד נחשב תובעני מבחינה גופנית ומנטלית ודורש אחריות רבה.",
    responsibilities: [
      "הטסת כלי טיס וביצוע משימות",
      "תכנון ותדריך לפני משימה",
      "קבלת החלטות מהירה בתנאי לחץ",
      "עבודה משותפת עם צוות אוויר וקרקע",
    ],
    interests: ["aviation", "leadership", "strategy"],
    relevant_subjects: ["physics", "math"],
    required_skills: {
      problem_solving: 3,
      leadership: 2,
      teamwork: 3,
      logical: 2,
      technical: 2,
      self_learning: 2,
    },
    environments: ["command", "field"],
    experience: ["sports_team", "youth_leadership", "competitions"],
    physicallyDemanding: true,
    mathHeavy: true,
    englishHeavy: true,
    prepTips: [
      "כדאי לשמור על כושר גופני והרגלי שינה ותזונה בריאים",
      "אפשר להעמיק בפיזיקה ובמתמטיקה ולהבין עקרונות של תעופה",
      "מומלץ לנסות סימולטור טיסה ביתי או חוג תעופה ודגמים",
      "פעילות בתנועת נוער או בקבוצת ספורט יכולה לחזק עבודת צוות והתמודדות עם לחץ",
    ],
  }),
  sampleRole({
    id: "air-traffic",
    title: "פקח/ית טיסה",
    category: "airforce",
    summary: "תפקיד שעוסק בדרך כלל בניהול ותיאום תנועת כלי טיס באוויר ועל הקרקע.",
    description:
      "פקחי ופקחיות טיסה מכוונים בדרך כלל כלי טיס ושומרים על מרווחי ביטחון ביניהם. העבודה עשויה לכלול ריכוז גבוה, תקשורת קולית מהירה ומדויקת וקבלת החלטות בזמן אמת. התפקיד מתאים למי ששומר על קור רוח ואוהב סדר ודיוק.",
    responsibilities: [
      "מעקב אחר תנועת כלי טיס",
      "מתן הנחיות לצוותי אוויר",
      "תיאום עם גורמים נוספים בזמן אמת",
      "שמירה על בטיחות ועל נהלי עבודה",
    ],
    interests: ["aviation", "strategy", "people"],
    relevant_subjects: ["physics", "math"],
    required_skills: {
      communication: 3,
      problem_solving: 3,
      analytical: 2,
      teamwork: 2,
      logical: 2,
    },
    environments: ["tech_office", "command"],
    experience: ["sports_team", "competitions"],
    physicallyDemanding: false,
    mathHeavy: false,
    englishHeavy: true,
    prepTips: [
      "כדאי לחזק את האנגלית המדוברת, למשל באמצעות שיחות, פודקאסטים וסרטים",
      "אפשר לתרגל משחקים שדורשים ריכוז, תכנון מרחבי וקבלת החלטות מהירה",
      "מומלץ לתרגל דיבור ברור ותמציתי מול קהל",
      "היכרות בסיסית עם עולם התעופה דרך קריאה או סימולטורים יכולה לעזור",
    ],
  }),
  sampleRole({
    id: "uav-operator",
    title: "מפעיל/ת כלי טיס בלתי מאויש",
    category: "airforce",
    summary: "תפקיד שעוסק בדרך כלל בהפעלת כלי טיס בלתי מאוישים מעמדת שליטה.",
    description:
      "מפעילי ומפעילות כלי טיס בלתי מאוישים שולטים בדרך כלל בכלי מרחוק ומשתמשים בו לאיסוף מידע ותמיכה במשימות. העבודה עשויה לכלול משמרות, ריכוז ממושך ועבודה צמודה עם צוות. התפקיד משלב טכנולוגיה, תעופה וקבלת החלטות.",
    responsibilities: [
      "הפעלת כלי טיס מעמדת שליטה",
      "תכנון וביצוע משימות",
      "איסוף והעברת מידע בזמן אמת",
      "עבודה מתואמת עם צוות וגורמים נוספים",
    ],
    interests: ["aviation", "tech_engineering", "intelligence"],
    relevant_subjects: ["physics", "cs", "robotics"],
    required_skills: {
      technical: 3,
      problem_solving: 2,
      analytical: 2,
      teamwork: 2,
      communication: 2,
    },
    environments: ["tech_office", "intel_research"],
    experience: ["tech_hobby", "robotics_team"],
    physicallyDemanding: false,
    mathHeavy: false,
    englishHeavy: true,
    prepTips: [
      "אפשר להתנסות בהטסת רחפן חובבים, תוך הקפדה על הכללים והחוק",
      "כדאי לנסות סימולטורי טיסה כדי להכיר עקרונות של תעופה",
      "מומלץ לתרגל ריכוז לאורך זמן ועבודה מסודרת",
      "חוג רובוטיקה או מייקרים יכול לחזק הבנה טכנית",
    ],
  }),

  // ---------- Combat ----------
  sampleRole({
    id: "infantry",
    title: "לוחם/ת חי״ר",
    category: "combat",
    summary: "תפקיד קרבי שעוסק בדרך כלל בפעילות מבצעית רגלית בשטח.",
    description:
      "לוחמי ולוחמות חי״ר פועלים בדרך כלל בשטח במסגרת צוות, בתנאים משתנים ומאתגרים. העבודה עשויה לכלול אימונים רבים, ניווט, משימות מבצעיות ואחריות הדדית בין חברי הצוות. התפקיד תובעני מבחינה גופנית ומנטלית ומבוסס על עבודת צוות.",
    responsibilities: [
      "ביצוע משימות מבצעיות בשטח",
      "השתתפות באימונים ותרגילים",
      "עבודה צמודה בצוות ושמירה הדדית",
      "שמירה על כשירות גופנית וציוד",
    ],
    interests: ["field", "leadership", "people"],
    relevant_subjects: [],
    required_skills: {
      teamwork: 3,
      leadership: 2,
      problem_solving: 2,
      communication: 1,
    },
    environments: ["field"],
    experience: ["sports_team", "youth_leadership"],
    physicallyDemanding: true,
    mathHeavy: false,
    englishHeavy: false,
    prepTips: [
      "כדאי לבנות הרגל של אימון גופני קבוע והדרגתי, כמו ריצה ואימוני כוח",
      "אפשר להשתתף בטיולים ובפעילויות שטח, למשל בתנועת נוער",
      "מומלץ להתנסות בניווט בסיסי עם מפה",
      "פעילות בקבוצת ספורט יכולה לחזק עבודת צוות והתמדה",
    ],
  }),
  sampleRole({
    id: "armor",
    title: "לוחם/ת שריון",
    category: "combat",
    summary: "תפקיד קרבי שעוסק בדרך כלל בהפעלת רכב משוריין במסגרת צוות.",
    description:
      "לוחמי ולוחמות שריון פועלים בדרך כלל כצוות קטן וצמוד שמפעיל רכב משוריין. העבודה עשויה לכלול תפעול מערכות טכניות, תחזוקת הרכב ופעילות בשטח לאורך זמן. התפקיד משלב פעילות גופנית, הבנה טכנית ועבודת צוות הדוקה.",
    responsibilities: [
      "תפעול רכב משוריין ומערכותיו",
      "תחזוקה שוטפת של הרכב והציוד",
      "ביצוע משימות מבצעיות בשטח",
      "עבודה בצוות קטן ומתואם",
    ],
    interests: ["field", "tech_engineering", "leadership"],
    relevant_subjects: [],
    required_skills: {
      teamwork: 3,
      technical: 2,
      problem_solving: 2,
      leadership: 1,
    },
    environments: ["field"],
    experience: ["sports_team", "tech_hobby"],
    physicallyDemanding: true,
    mathHeavy: false,
    englishHeavy: false,
    prepTips: [
      "כדאי לשמור על כושר גופני באמצעות אימונים קבועים",
      "אפשר להתעניין במכונאות ובאופן הפעולה של כלי רכב",
      "מומלץ לתרגל עבודה בצוות קטן, למשל בספורט קבוצתי",
      "פעילויות שטח בתנועת נוער יכולות להכין להתמודדות עם תנאים משתנים",
    ],
  }),
  sampleRole({
    id: "combat-engineering",
    title: "לוחם/ת הנדסה קרבית",
    category: "combat",
    summary: "תפקיד קרבי שמשלב בדרך כלל פעילות בשטח עם משימות הנדסיות.",
    description:
      "לוחמי ולוחמות הנדסה קרבית פועלים בדרך כלל בשטח ומבצעים משימות שמשלבות לחימה עם עבודה הנדסית. העבודה עשויה לכלול פתיחת צירים, טיפול במכשולים ותפעול ציוד ייעודי. התפקיד תובעני גופנית ומתאים למי שאוהב לשלב שטח עם פתרון בעיות מעשי.",
    responsibilities: [
      "ביצוע משימות הנדסיות בשטח",
      "תפעול ציוד וכלים ייעודיים",
      "השתתפות במשימות מבצעיות ובאימונים",
      "עבודת צוות תחת תנאים מאתגרים",
    ],
    interests: ["field", "tech_engineering", "strategy"],
    relevant_subjects: ["physics"],
    required_skills: {
      teamwork: 3,
      problem_solving: 3,
      technical: 2,
      leadership: 1,
    },
    environments: ["field"],
    experience: ["sports_team", "tech_hobby", "youth_leadership"],
    physicallyDemanding: true,
    mathHeavy: false,
    englishHeavy: false,
    prepTips: [
      "כדאי לבנות הרגל של אימון גופני קבוע, עם דגש על סיבולת וכוח",
      "אפשר להתנסות בעבודות ידיים, בנייה או תיקונים בבית",
      "מומלץ להשתתף בפעילויות שטח ובטיולים",
      "ספורט קבוצתי יכול לחזק עבודת צוות ותקשורת",
    ],
  }),

  // ---------- Medical ----------
  sampleRole({
    id: "combat-medic",
    title: "חובש/ת קרבי/ת",
    category: "medical",
    summary: "תפקיד שעוסק בדרך כלל במתן טיפול רפואי ראשוני לצד כוחות בשטח.",
    description:
      "חובשים וחובשות קרביים מלווים בדרך כלל כוחות בשטח ואחראים על טיפול רפואי ראשוני. העבודה עשויה לכלול מתן עזרה ראשונה בתנאים קשים, שמירה על ציוד רפואי והדרכת אחרים. התפקיד דורש קור רוח, אחריות ויכולת לפעול תחת לחץ.",
    responsibilities: [
      "מתן טיפול רפואי ראשוני בשטח",
      "שמירה על ציוד רפואי ותקינותו",
      "הדרכת חברי הצוות בעזרה ראשונה",
      "מעקב אחר מצב הבריאות של הכוח",
    ],
    interests: ["medicine", "field", "people"],
    relevant_subjects: ["biology", "chemistry"],
    required_skills: {
      problem_solving: 3,
      teamwork: 3,
      communication: 2,
      leadership: 2,
      self_learning: 1,
    },
    environments: ["field", "people"],
    experience: ["first_aid_volunteering", "sports_team", "youth_leadership"],
    physicallyDemanding: true,
    mathHeavy: false,
    englishHeavy: false,
    prepTips: [
      "אפשר לעבור קורס עזרה ראשונה ולהתנדב בארגון הצלה",
      "כדאי לשמור על כושר גופני באמצעות אימונים קבועים",
      "מומלץ להעמיק בביולוגיה וללמוד על גוף האדם",
      "פעילות בתנועת נוער יכולה לחזק אחריות והדרכה",
    ],
  }),
  sampleRole({
    id: "clinic-medic",
    title: "חובש/ת מרפאה",
    category: "medical",
    summary: "תפקיד שעוסק בדרך כלל בטיפול רפואי ראשוני ובסיוע לצוות במרפאה.",
    description:
      "חובשי וחובשות מרפאה עובדים בדרך כלל לצד רופאים ואחיות ומטפלים במגוון פניות. העבודה עשויה לכלול בדיקות בסיסיות, מתן טיפול ראשוני, תיעוד ושיחה עם מטופלים. התפקיד מתאים למי שאוהב לעזור לאנשים ומתעניין ברפואה.",
    responsibilities: [
      "קבלת מטופלים וביצוע בדיקות בסיסיות",
      "סיוע לצוות הרפואי",
      "תיעוד ומעקב אחר טיפולים",
      "שמירה על סדר ועל ציוד המרפאה",
    ],
    interests: ["medicine", "people"],
    relevant_subjects: ["biology", "chemistry"],
    required_skills: {
      communication: 3,
      teamwork: 2,
      problem_solving: 2,
      self_learning: 2,
    },
    environments: ["people"],
    experience: ["first_aid_volunteering", "tutoring"],
    physicallyDemanding: false,
    mathHeavy: false,
    englishHeavy: false,
    prepTips: [
      "אפשר לעבור קורס עזרה ראשונה ולהתנדב בארגון הצלה או בבית חולים",
      "כדאי להעמיק בביולוגיה ובכימיה",
      "מומלץ לתרגל הקשבה ושיחה רגישה עם אנשים",
      "קריאת מקורות על בריאות ורפואה, גם באנגלית, יכולה להעשיר את הידע",
    ],
  }),

  // ---------- Training ----------
  sampleRole({
    id: "fitness-instructor",
    title: "מדריך/ת כושר קרבי",
    category: "training",
    summary: "תפקיד שעוסק בדרך כלל בהדרכת אימונים גופניים ובשיפור כושר של חיילים.",
    description:
      "מדריכי ומדריכות כושר קרבי מתכננים ומעבירים בדרך כלל אימונים גופניים לקבוצות. העבודה עשויה לכלול הדגמה, תיקון טכניקה, מעקב אחר התקדמות ומתן מוטיבציה. התפקיד משלב ספורט, הדרכה ועבודה עם אנשים.",
    responsibilities: [
      "תכנון והעברת אימונים גופניים",
      "הדגמה ותיקון טכניקה",
      "מעקב אחר התקדמות המתאמנים",
      "שמירה על בטיחות באימונים",
    ],
    interests: ["people", "field", "leadership"],
    relevant_subjects: ["biology"],
    required_skills: {
      communication: 3,
      leadership: 3,
      teamwork: 2,
      self_learning: 1,
    },
    environments: ["people", "field"],
    experience: ["sports_team", "youth_leadership", "tutoring"],
    physicallyDemanding: true,
    mathHeavy: false,
    englishHeavy: false,
    prepTips: [
      "כדאי לשמור על שגרת אימונים קבועה ולהכיר סוגי אימון שונים",
      "אפשר להתנדב להדריך ילדים בחוג ספורט או בתנועת נוער",
      "מומלץ ללמוד על פיזיולוגיה, תזונה ומניעת פציעות",
      "תרגול הסבר והדגמה מול קבוצה יכול לחזק את יכולות ההדרכה",
    ],
  }),
  sampleRole({
    id: "simulator-instructor",
    title: "מדריך/ת סימולטורים",
    category: "training",
    summary: "תפקיד שעוסק בדרך כלל בהדרכה ובתרגול באמצעות מערכות סימולציה.",
    description:
      "מדריכי ומדריכות סימולטורים מלמדים בדרך כלל הפעלה של מערכות ותרחישים בסביבה מדומה. העבודה עשויה לכלול הכנת תרחישים, הפעלת המערכת, משוב למתאמנים ותחזוקה בסיסית. התפקיד משלב הבנה טכנית עם הדרכה ועבודה עם אנשים.",
    responsibilities: [
      "העברת הדרכות על גבי סימולטור",
      "הכנה והפעלה של תרחישי תרגול",
      "מתן משוב למתאמנים",
      "שמירה על תקינות המערכת",
    ],
    interests: ["people", "tech_engineering", "aviation"],
    relevant_subjects: ["physics", "cs"],
    required_skills: {
      communication: 3,
      technical: 2,
      leadership: 2,
      problem_solving: 2,
      teamwork: 1,
    },
    environments: ["people", "tech_office"],
    experience: ["tutoring", "youth_leadership", "tech_hobby"],
    physicallyDemanding: false,
    mathHeavy: false,
    englishHeavy: false,
    prepTips: [
      "אפשר להתנסות בהדרכה, למשל בשיעורי עזר או בתנועת נוער",
      "כדאי להכיר משחקי סימולציה וסימולטורים ביתיים",
      "מומלץ לתרגל מתן משוב בונה וברור",
      "העמקה בפיזיקה או במדעי המחשב יכולה לעזור בהבנת המערכות",
    ],
  }),
  sampleRole({
    id: "education-nco",
    title: "מש״ק/ית חינוך",
    category: "training",
    summary: "תפקיד שעוסק בדרך כלל בהעברת פעילויות חינוכיות ובליווי חיילים.",
    description:
      "מש״קי ומש״קיות חינוך מתכננים ומעבירים בדרך כלל פעילויות, שיחות וסיורים בנושאי ערכים, היסטוריה וזהות. העבודה עשויה לכלול עבודה מול קבוצות, יצירתיות בהכנת תכנים וקשר אישי עם חיילים. התפקיד מתאים למי שאוהב אנשים, הדרכה ועשייה חינוכית.",
    responsibilities: [
      "תכנון והעברת פעילויות חינוכיות",
      "הנחיית שיחות ודיונים בקבוצה",
      "ארגון סיורים ואירועים",
      "ליווי והקשבה לחיילים",
    ],
    interests: ["people", "leadership", "other"],
    relevant_subjects: ["other"],
    required_skills: {
      communication: 3,
      leadership: 2,
      creativity: 2,
      teamwork: 2,
    },
    environments: ["people"],
    experience: ["youth_leadership", "tutoring"],
    physicallyDemanding: false,
    mathHeavy: false,
    englishHeavy: false,
    prepTips: [
      "כדאי להדריך בתנועת נוער או להתנדב בחונכות",
      "אפשר להעמיק בהיסטוריה, ספרות ומדעי החברה",
      "מומלץ לתרגל הנחיית דיון ועמידה מול קהל",
      "הכנת פעילות יצירתית לקבוצה יכולה לפתח רעיונות חינוכיים",
    ],
  }),

  // ---------- Command ----------
  sampleRole({
    id: "officer-track",
    title: "מסלול קצונה ופיקוד",
    category: "command",
    summary: "מסלול שעוסק בדרך כלל בהובלת אנשים, קבלת החלטות ואחריות על משימות.",
    description:
      "קצינים וקצינות אחראים בדרך כלל על צוותים, משימות ותהליכים, בתחומים מגוונים. העבודה עשויה לכלול תכנון, קבלת החלטות, ליווי אישי של חיילים ועבודה מול גורמים רבים. זהו מסלול שדורש מנהיגות, אחריות ויכולת ללמוד מטעויות.",
    responsibilities: [
      "הובלת צוות ואחריות על אנשים",
      "תכנון משימות וקבלת החלטות",
      "ליווי אישי ומקצועי של חיילים",
      "תיאום עם גורמים שונים",
    ],
    interests: ["leadership", "people", "strategy"],
    relevant_subjects: ["other"],
    required_skills: {
      leadership: 3,
      communication: 3,
      problem_solving: 2,
      teamwork: 2,
      analytical: 1,
    },
    environments: ["command", "people"],
    experience: ["youth_leadership", "sports_team", "tutoring"],
    physicallyDemanding: false,
    mathHeavy: false,
    englishHeavy: false,
    prepTips: [
      "כדאי לקחת על עצמך תפקידי אחריות, כמו הדרכה בתנועת נוער או מועצת תלמידים",
      "אפשר לקרוא ספרים ומאמרים על מנהיגות וקבלת החלטות",
      "מומלץ לתרגל הקשבה ומתן משוב לאחרים",
      "שמירה על כושר גופני יכולה לעזור בהתמודדות עם עומס",
    ],
  }),
  sampleRole({
    id: "squad-commander",
    title: "מפקד/ת כיתה",
    category: "command",
    summary: "תפקיד שעוסק בדרך כלל בהובלה ישירה של צוות קטן של חיילים.",
    description:
      "מפקדי ומפקדות כיתה אחראים בדרך כלל על צוות קטן ועל ההכשרה, המשמעת והרווחה שלו. העבודה עשויה לכלול הדרכה, דוגמה אישית, קבלת החלטות בשטח וליווי אישי. התפקיד משלב מנהיגות, עבודה עם אנשים ולעיתים קרובות גם פעילות שטח.",
    responsibilities: [
      "הובלה ישירה של צוות קטן",
      "הדרכה ואימון של חיילים",
      "דוגמה אישית ושמירה על משמעת",
      "ליווי אישי ודאגה לחיילים",
    ],
    interests: ["leadership", "field", "people"],
    relevant_subjects: [],
    required_skills: {
      leadership: 3,
      communication: 2,
      teamwork: 3,
      problem_solving: 2,
    },
    environments: ["command", "field", "people"],
    experience: ["youth_leadership", "sports_team"],
    physicallyDemanding: true,
    mathHeavy: false,
    englishHeavy: false,
    prepTips: [
      "כדאי להדריך קבוצה בתנועת נוער או לקחת תפקיד קפטן בקבוצת ספורט",
      "אפשר לבנות שגרת אימונים קבועה לשמירה על כושר",
      "מומלץ לתרגל מתן הוראות ברורות והסבר משימה",
      "קריאה על מנהיגות ודוגמה אישית יכולה לעורר מחשבה",
    ],
  }),

  // ---------- Logistics ----------
  sampleRole({
    id: "logistics-nco",
    title: "מש״ק/ית לוגיסטיקה",
    category: "logistics",
    summary: "תפקיד שעוסק בדרך כלל בניהול ציוד, אספקה ומלאי.",
    description:
      "מש״קי ומש״קיות לוגיסטיקה דואגים בדרך כלל שהציוד והאספקה יגיעו למקום הנכון בזמן. העבודה עשויה לכלול ניהול מלאי, עבודה עם מערכות ממוחשבות, תיאום הזמנות ופתרון בעיות שוטפות. התפקיד מתאים למי שאוהב סדר, ארגון ותכנון.",
    responsibilities: [
      "ניהול ומעקב אחר מלאי וציוד",
      "תיאום הזמנות ואספקה",
      "עבודה עם מערכות רישום ממוחשבות",
      "פתרון בעיות לוגיסטיות שוטפות",
    ],
    interests: ["strategy", "people"],
    relevant_subjects: ["math"],
    required_skills: {
      problem_solving: 3,
      analytical: 2,
      communication: 2,
      teamwork: 2,
    },
    environments: ["tech_office", "people"],
    experience: ["youth_leadership", "tutoring"],
    physicallyDemanding: false,
    mathHeavy: false,
    englishHeavy: false,
    prepTips: [
      "כדאי לתרגל עבודה עם גיליונות אלקטרוניים כמו Excel",
      "אפשר לקחת אחריות על ארגון אירוע, טיול או פעילות בבית הספר",
      "מומלץ לפתח שיטה אישית לניהול משימות וזמן",
      "התנדבות בארגון שמחלק מזון או ציוד יכולה לתת ניסיון לוגיסטי",
    ],
  }),
  sampleRole({
    id: "operations-nco",
    title: "מש״ק/ית מבצעים",
    category: "logistics",
    summary: "תפקיד שעוסק בדרך כלל בתיאום, מעקב ושליטה על פעילויות שוטפות.",
    description:
      "מש״קי ומש״קיות מבצעים עובדים בדרך כלל בחדר מבצעים ומרכזים מידע על פעילויות בזמן אמת. העבודה עשויה לכלול מעקב, דיווח, תיאום בין גורמים ועבודה במשמרות. התפקיד דורש ריכוז, סדר ותקשורת ברורה.",
    responsibilities: [
      "מעקב אחר פעילויות שוטפות בזמן אמת",
      "קבלה והעברה של דיווחים",
      "תיאום בין גורמים שונים",
      "תיעוד ושמירה על תמונת מצב עדכנית",
    ],
    interests: ["strategy", "leadership", "intelligence"],
    relevant_subjects: [],
    required_skills: {
      communication: 3,
      problem_solving: 2,
      analytical: 2,
      teamwork: 2,
      technical: 1,
    },
    environments: ["command", "tech_office"],
    experience: ["youth_leadership", "sports_team"],
    physicallyDemanding: false,
    mathHeavy: false,
    englishHeavy: false,
    prepTips: [
      "כדאי לתרגל ריבוי משימות וסדר עדיפויות, למשל בארגון פעילות",
      "אפשר לתרגל דיווח קצר וברור בכתב ובעל פה",
      "מומלץ להכיר כלים ממוחשבים בסיסיים כמו גיליונות ומסמכים משותפים",
      "תפקיד ארגוני בתנועת נוער או במועצת תלמידים יכול לחזק תיאום",
    ],
  }),
];

export const ROLE_MAP: Record<string, MilitaryRole> = Object.fromEntries(
  ROLES.map((role) => [role.id, role]),
);

export function getRole(id: string): MilitaryRole | undefined {
  return ROLE_MAP[id];
}
