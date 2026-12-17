import Image from "next/image";
import Link from "next/link";
import { HeroCta } from "@/components/landing-cta";
import { Icon, type IconName } from "@/components/icons";
import { LinkButton } from "@/components/ui";
import { ROLES } from "@/lib/data/roles";

const STRIP: { icon: IconName; title: string; text: string }[] = [
  { icon: "user", title: "פרופיל אישי", text: "שאלון קצר שנשמר תוך כדי ואפשר לערוך בכל זמן" },
  { icon: "target", title: "התאמת תפקידים", text: `${ROLES.length} תפקידים עם הסבר שקוף למה הם עולים` },
  { icon: "route", title: "מסע הכנה אישי", text: "משימות אינטראקטיביות ברמות עולות, בתוך האפליקציה" },
  { icon: "branch", title: "סימולטור מסלולים", text: "השוואה בין דרכי הכנה חלופיות" },
];

const JOURNEY: { icon: IconName; title: string; text: string }[] = [
  { icon: "edit", title: "ממלאים שאלון", text: "תחומי עניין, לימודים, מיומנויות והעדפות" },
  { icon: "sparkle", title: "מקבלים המלצות", text: "3–5 תפקידים עם פירוט ההתאמה" },
  { icon: "target", title: "בוחרים תפקיד יעד", text: "מכירים את התפקיד ואת מצב אימות המידע" },
  { icon: "route", title: "יוצאים למסע", text: "רמות, משימות, כוכבים ונקודות כמו במשחק" },
  { icon: "check", title: "עוקבים ומתקדמים", text: "מסמנים משימות ורואים את ההתקדמות" },
];

export default function LandingPage() {
  return (
    <>
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-10 sm:px-6 md:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
        <div className="animate-fade-up lg:pe-6">
          <p className="mb-4 flex items-center gap-3 text-sm text-muted">
            <span className="h-px w-10 bg-line-strong" /> הכוונה אישית לתלמידי ט׳–י״ב
          </p>
          <h1 className="text-4xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl">
            העתיד שלך מתחיל
            <br />
            <span className="text-accent">עוד לפני הגיוס</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
            גלו אילו תפקידים בצה״ל עשויים להתאים לכם, הבינו את האפשרויות והתקדמו במסע הכנה אישי ברמות.
          </p>
          <div className="mt-8">
            <HeroCta />
          </div>
          <p className="mt-5 flex items-center gap-2 text-sm text-faint">
            <Icon name="lock" className="size-4" /> בלי הרשמה, בלי תעודת זהות. הנתונים נשמרים במכשיר שלך בלבד.
          </p>
        </div>

        {/* Photo panel with a slanted edge + small illustrative card */}
        <div className="relative animate-fade-up [animation-delay:120ms]">
          <div className="relative aspect-[700/376] overflow-hidden rounded-[1.75rem] bg-accent lg:[clip-path:polygon(12%_0,100%_0,100%_100%,0_100%)]">
            <Image
              src="/images/hero.jpg"
              alt="שלושה צעירים מחובקים מביטים יחד אל הנוף בשעת שקיעה"
              fill
              priority
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
          <div aria-hidden="true" className="absolute -bottom-5 start-4 flex w-64 items-center gap-3 rounded-2xl border border-line bg-surface p-3 shadow-xl sm:start-8">
            <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent">
              <Icon name="code" className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">מפתח/ת תוכנה</div>
              <div className="text-[11px] text-faint">תצוגה לדוגמה</div>
            </div>
            <div className="text-end">
              <div className="text-sm font-bold tabular-nums text-accent">85</div>
              <div className="text-[10px] text-faint">התאמה</div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature strip */}
      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STRIP.map((f) => (
            <div key={f.title} className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sm">
              <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
                <Icon name={f.icon} className="size-6" />
              </div>
              <div>
                <h2 className="font-semibold">{f.title}</h2>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Journey timeline */}
      <section id="journey" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 md:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">מסע ההכנה שלך</h2>
            <p className="mt-2 text-muted">תהליך ברור ומדורג — מהיכרות עם עצמך ועד תוכנית פעולה.</p>
          </div>
          <LinkButton href="/about" variant="secondary" size="sm" icon="arrowLeft" className="flex-row-reverse self-start">
            איך המנוע עובד
          </LinkButton>
        </div>
        <ol className="relative mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
          <span aria-hidden="true" className="absolute inset-x-[10%] top-6 hidden h-0.5 bg-line-strong lg:block" />
          {JOURNEY.map((s, i) => (
            <li key={s.title} className="relative flex gap-4 lg:flex-col lg:items-center lg:text-center">
              <span className={`relative grid size-12 shrink-0 place-items-center rounded-full border-2 ${i === 0 ? "border-accent bg-accent text-bg" : "border-line-strong bg-surface text-accent"}`}>
                <Icon name={s.icon} className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Trust & privacy */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 md:pb-20">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-sm">
            <div className="flex items-center gap-2 text-warn">
              <Icon name="shield" />
              <h2 className="text-lg font-semibold text-ink">אמינות ושקיפות</h2>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li className="flex gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent" />לכל תפקיד מוצג מצב אימות ומקור רשמי לבדיקה.</li>
              <li className="flex gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent" />איננו ממציאים תנאי קבלה. כשאין מידע מאומת — כתוב ״המידע טרם אומת״.</li>
              <li className="flex gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent" />ציון ההתאמה אינו הסתברות לקבלה, זימון או שיבוץ.</li>
              <li className="flex gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent" />PIVOT עצמאית ואינה קשורה לצה״ל או מייצגת אותו.</li>
            </ul>
            <Link href="/about" className="mt-5 inline-block text-sm font-medium text-accent hover:underline">על מקורות המידע ←</Link>
          </div>
          <div className="rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-sm">
            <div className="flex items-center gap-2 text-accent">
              <Icon name="lock" />
              <h2 className="text-lg font-semibold text-ink">פרטיות כברירת מחדל</h2>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li className="flex gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent" />אוספים רק מה שנדרש להתאמה. שם — רשות בלבד.</li>
              <li className="flex gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent" />לא מבקשים תעודת זהות, מסמכים רפואיים, כתובת או פרטי כניסה.</li>
              <li className="flex gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent" />הנתונים נשמרים במכשיר שלך, ואפשר למחוק הכול בלחיצה.</li>
            </ul>
            <Link href="/privacy" className="mt-5 inline-block text-sm font-medium text-accent hover:underline">להודעת הפרטיות ←</Link>
          </div>
        </div>
      </section>

      {/* Final CTA banner */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="relative overflow-hidden rounded-[1.75rem] bg-[#e3e9cf] px-6 py-10 sm:px-12">
          <svg viewBox="0 0 800 120" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full">
            <path d="M0 120V80c80-50 150-40 230 0s140 30 230-10 170-30 340 20v30z" fill="#bcc99a" opacity=".6" />
            <path d="M0 120V100c120-40 220-30 320 0s220 20 480-20v40z" fill="#9db374" opacity=".55" />
          </svg>
          <div className="relative flex flex-col items-center gap-6 text-center md:flex-row md:justify-between md:text-start">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">מוכנים להתחיל?</h2>
              <p className="mt-2 max-w-lg text-muted">כמה דקות של שאלון — ותוכנית אישית שאפשר להתחיל בה כבר השבוע.</p>
            </div>
            <HeroCta />
          </div>
        </div>
      </section>
    </>
  );
}
