import type { Metadata } from "next";
import Link from "next/link";
import { ROLES } from "@/lib/data/roles";
import { OFFICIAL_REFERENCE } from "@/lib/data/taxonomy";
import { FACTOR_LABELS, FACTOR_WEIGHTS } from "@/lib/matching/engine";

export const metadata: Metadata = { title: "אודות ומקורות מידע" };

export default function AboutPage() {
  const verified = ROLES.filter((r) => r.verification_status === "verified").length;
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-3xl font-bold">אודות PIVOT ומקורות המידע</h1>
      <p className="mt-3 text-muted">
        PIVOT מסייעת לתלמידי תיכון להכיר תפקידים אפשריים, להבין מה עשוי להתאים להם ולבנות תוכנית הכנה אישית. המערכת מספקת הכוונה — לא הבטחת שיבוץ.
      </p>

      <div className="mt-10 space-y-8 leading-relaxed">
        <section className="rounded-[var(--radius-card)] border border-warn/30 bg-warn/5 p-5">
          <h2 className="text-xl font-semibold">מצב אימות המידע</h2>
          <p className="mt-3 text-muted">
            המאגר כולל {ROLES.length} תפקידים. {verified === 0 ? "כולם" : `${ROLES.length - verified} מהם`} מסומנים <strong className="text-warn">״נתוני דוגמה · לא אומת״</strong>: התיאורים נכתבו ב-PIVOT
            כתיאור כללי של אופי העבודה, ולא נבדקו מול מקור רשמי.
          </p>
          <ul className="mt-3 list-disc space-y-1.5 ps-5 text-muted">
            <li>איננו מציגים תנאי סף, שלבי מיון, דרישות לימוד או משכי שירות שלא אומתו. במקומם מופיע ״המידע טרם אומת״.</li>
            <li>לכל תפקיד מצורף קישור ל<a href={OFFICIAL_REFERENCE.url} target="_blank" rel="noreferrer" className="text-accent hover:underline">{OFFICIAL_REFERENCE.name}</a> לבדיקה עצמאית. הקישור אינו אומר שהמידע ב-PIVOT אומת מולו.</li>
            <li>המלצות ההכנה הן הצעות כלליות לפיתוח אישי, ואינן דרישות רשמיות.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold">איך עובד מנוע ההתאמה</h2>
          <p className="mt-3 text-muted">המנוע מבוסס חוקים ושקוף. הוא משווה את הפרופיל שלך למאפייני כל תפקיד לפי הגורמים הבאים:</p>
          <ul className="mt-3 space-y-1.5 text-muted">
            {(Object.keys(FACTOR_WEIGHTS) as (keyof typeof FACTOR_WEIGHTS)[]).map((k) => (
              <li key={k} className="flex justify-between rounded-lg bg-surface px-3 py-2">
                <span>{FACTOR_LABELS[k]}</span>
                <span className="tabular-nums text-faint" dir="ltr">{Math.round(FACTOR_WEIGHTS[k] * 100)}%</span>
              </li>
            ))}
          </ul>
          <ul className="mt-4 list-disc space-y-1.5 ps-5 text-muted">
            <li>גורם שאין לגביו מידע (למשל מיומנויות שלא דורגו) אינו נכלל בחישוב — במקום לנחש, המשקל מחולק מחדש, ומוצגת הערה על נתונים חסרים.</li>
            <li>הציון מעוגל לכפולות של 5 כדי לא להציג דיוק מדומה.</li>
            <li>הציון מבטא התאמה לפרופיל בלבד. <strong>הוא אינו הסתברות לקבלה, זימון או שיבוץ.</strong></li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold">AI ב-PIVOT</h2>
          <p className="mt-3 text-muted">
            כאשר מוגדר ספק AI בשרת, אפשר לקבל הסבר התאמה אישי ומענה לשאלות על תפקיד. ה-AI מקבל רק את המידע שבמאגר ומונחה לא להמציא תנאי זכאות או שלבי מיון.
            כשאין ספק זמין, המערכת אומרת זאת במפורש ופועלת עם המנוע מבוסס החוקים — בלי להעמיד פנים שבוצעה קריאת AI.
          </p>
        </section>

        <section className="rounded-[var(--radius-card)] border border-line bg-surface p-5">
          <h2 className="font-semibold">הבהרה</h2>
          <p className="mt-2 text-sm text-muted">
            PIVOT היא פלטפורמה עצמאית ואינה קשורה לצה״ל או מייצגת אותו. לשאלות על תנאי קבלה ותהליכי מיון יש לפנות לגורמים הרשמיים. <Link href="/privacy" className="text-accent hover:underline">הודעת פרטיות</Link>
          </p>
        </section>
      </div>
    </article>
  );
}
