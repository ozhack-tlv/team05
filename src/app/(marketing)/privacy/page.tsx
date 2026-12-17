import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "הודעת פרטיות" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-3xl font-bold">הודעת פרטיות</h1>
      <p className="mt-3 text-muted">PIVOT מיועדת גם לבני ובנות נוער, ולכן ברירות המחדל שלנו שמרניות. בקצרה: אנחנו אוספים מעט, שומרים אצלך, ומאפשרים למחוק הכול.</p>

      <div className="mt-10 space-y-8 leading-relaxed">
        <section>
          <h2 className="text-xl font-semibold">איזה מידע נאסף</h2>
          <ul className="mt-3 list-disc space-y-1.5 ps-5 text-muted">
            <li>כתובת אימייל וסיסמה (רק אם יצרת חשבון) — האימייל משמש להתחברות בלבד, והסיסמה נשמרת בהצפנה חד-כיוונית ואיננה ניתנת לשחזור.</li>
            <li>שם תצוגה (רשות בלבד), כיתה ומועד גיוס משוער (רשות).</li>
            <li>מגמות, רמות לימוד, תחומי עניין, הערכה עצמית של מיומנויות והעדפות שירות.</li>
            <li>תפקיד היעד, המשימות שלך וסטטוס ההתקדמות.</li>
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-semibold">קבוצות כושר קרבי</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            אם נרשמת לקבוצות כושר קרבי, נשמרים בשרת: שם תצוגה (אפשר כינוי), שנת וחודש לידה, אזור כללי (לא כתובת), רמת אימון, זמנים פנויים, סימון אישור הורים לקטינים, והשתתפותך בקבוצות: הצבעות, אישורי הגעה והודעות מארגן/ת. משתתפים אחרים רואים רק שם תצוגה ורמה. לא נשמרים ולא מוצגים מספר תעודת זהות, מסמכים, טלפון או כתובת מדויקת. אימות הגיל בגרסה זו הוא הצהרה עצמית (דמו) ואינו אימות זהות אמיתי. מחיקת החשבון מוחקת גם את כל נתוני הקבוצות שלך.
          </p>
          <h2 className="mt-8 text-xl font-semibold">מה איננו מבקשים לעולם</h2>
          <ul className="mt-3 list-disc space-y-1.5 ps-5 text-muted">
            <li>מספר תעודת זהות, פרטי כניסה למערכות צה״ל או כל מערכת אחרת.</li>
            <li>מסמכים או מידע רפואי, כתובת מגורים מדויקת.</li>
            <li>מידע מסווג או חסוי מכל סוג.</li>
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-semibold">היכן המידע נשמר</h2>
          <p className="mt-3 text-muted">
            ללא חשבון, הנתונים נשמרים רק בדפדפן שלך (Local Storage) במכשיר שבו השתמשת. אם יצרת חשבון, הפרופיל, ההמלצות והמסלול נשמרים גם בשרת, מקושרים לחשבון שלך בלבד, ומסונכרנים בין המכשירים שלך. הפרופיל שלך אינו נגיש למשתמשים אחרים. בהתנתקות הנתונים מוסרים מהמכשיר.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold">יכולות AI</h2>
          <p className="mt-3 text-muted">
            כאשר יכולות ה-AI זמינות ובחרת להשתמש בהן (למשל ״יצירת הסבר אישי״ או שאלה על תפקיד), נשלח לשרת סיכום אנונימי של הפרופיל — ללא שם — או השאלה שכתבת, והשרת מעביר אותם לספק ה-AI כדי לנסח תשובה. מפתחות ה-API נשמרים בצד השרת בלבד. אל תכלול/י פרטים מזהים בשאלות. במסע (משימות לפי רמות) נשלחים גם סיכום התקדמות קודמת של המשימות, ובמשימות כתובות — הטקסט שכתבת לקבלת משוב. אין לכתוב בהן פרטים מזהים.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold">מחיקה ושליטה</h2>
          <p className="mt-3 text-muted">
            בכל רגע אפשר להוריד עותק של הנתונים או למחוק את כולם (כולל החשבון עצמו) דרך{" "}
            <Link href="/profile" className="text-accent hover:underline">פרופיל והגדרות</Link>. ניקוי נתוני הדפדפן מוחק את העותק שבמכשיר בלבד; החשבון והנתונים בשרת נמחקים רק דרך מחיקת החשבון.
          </p>
        </section>
        <section className="rounded-[var(--radius-card)] border border-line bg-surface p-5">
          <h2 className="font-semibold">הבהרה</h2>
          <p className="mt-2 text-sm text-muted">PIVOT היא פלטפורמה עצמאית ואינה קשורה לצה״ל או מייצגת אותו.</p>
        </section>
      </div>
    </article>
  );
}
