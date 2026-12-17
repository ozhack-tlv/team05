"use client";
import { Icon } from "@/components/icons";
import { useSyncExternalStore } from "react";
import { Badge, Button, Card, LinkButton } from "@/components/ui";

const GROUPS = [
  { title: "קבוצת ריצה קבועה", text: "ריצה בקבוצה פעמיים עד שלוש בשבוע, בקצב שמתאים לכולם. קל להתמיד כשמישהו מחכה לך." },
  { title: "אימוני כוח עם משקל הגוף", text: "מתח, שכיבות סמיכה, כפיפות בטן וסקוואט, בקבוצה קטנה ועם מדריך/ה או מורה לחינוך גופני." },
  { title: "הכנה גופנית בתנועת נוער, במועדון ספורט או בבית הספר", text: "קבוצות שכבר פועלות סביבך. שאלו את המורה לחינוך גופני או את היועץ/ת מה קיים בקרבתכם." },
  { title: "שותף/ה לאימון", text: "חבר/ה שמתכוננים איתו/ה לאותו כיוון. קבעו ימים קבועים ועקבו אחד אחרי השנייה." },
];

/** Shown to students who show interest in combat roles. General preparation only: no official requirements. */
export function CombatFitnessCard() {
  return (
    <Card>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-semibold">הכנה גופנית לקראת שירות קרבי</h2>
        <Badge tone="accent" icon="target">מתאים לך כי התעניינת בלחימה ושטח</Badge>
      </div>
      <p className="mt-1 text-sm text-muted">
        כושר גופני נבנה לאורך זמן, והכי קל לעשות את זה בקבוצה. אלה סוגי הקבוצות שכדאי לחפש באזור שלך:
      </p>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {GROUPS.map((g) => (
          <li key={g.title} className="rounded-xl border border-line bg-surface-2/50 p-3 text-sm">
            <div className="flex items-center gap-2 font-semibold"><Icon name="sparkle" className="size-4 text-accent" />{g.title}</div>
            <p className="mt-1 text-muted">{g.text}</p>
          </li>
        ))}
      </ul>
      <ul className="mt-4 space-y-1.5 text-sm text-muted">
        <li className="flex gap-2"><Icon name="alert" className="mt-0.5 size-4 shrink-0 text-warn" /><span>מתחילים בהדרגה ומתקדמים בהדרגה. לפני אימונים עצימים כדאי להתייעץ עם רופא/ה או עם המשפחה. PIVOT לא אוספת מידע רפואי.</span></li>
        <li className="flex gap-2"><Icon name="alert" className="mt-0.5 size-4 shrink-0 text-warn" /><span>זו המלצת הכנה כללית. PIVOT אינה יודעת מה הדרישות הגופניות הרשמיות, והן לא אומתו. את הפרטים הרשמיים יש לברר מול גורם מוסמך, כמו יועץ/ת בית הספר.</span></li>
        <li className="flex gap-2"><Icon name="alert" className="mt-0.5 size-4 shrink-0 text-warn" /><span>הכנה גופנית אינה מבטיחה קבלה לתפקיד.</span></li>
      </ul>
      <div className="mt-4"><LinkButton href="/fitness" icon="users">לקבוצות כושר קרבי ב-PIVOT</LinkButton></div>
    </Card>
  );
}

const DISMISS_KEY = "pivot:fitness-invite-dismissed";
const listeners = new Set<() => void>();
function subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; }
const read = () => (typeof window === "undefined" ? true : window.localStorage.getItem(DISMISS_KEY) === "1");

/**
 * Personalised invitation to Combat Fitness groups. Shown only to students in the invited grades who
 * show interest in combat roles (see shouldInviteToFitness). Never claims eligibility or acceptance.
 */
export function FitnessInvite() {
  const dismissed = useSyncExternalStore(subscribe, read, () => true);
  if (dismissed) return null;
  return (
    <Card className="relative overflow-hidden border-accent/40 bg-gradient-to-br from-accent/10 to-surface/80">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-accent text-bg"><Icon name="users" className="size-7" /></span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold">מתעניין בשירות קרבי? אולי הגיע הזמן להתכונן ביחד.</h2>
          <p className="mt-1 text-sm text-muted">מצא קבוצת כושר קרבי באזור שלך, התאמן עם אנשים בגילך והתקדם לקראת השירות.</p>
          <p className="mt-1 text-xs text-faint">הכנה גופנית כללית בלבד. ההשתתפות אינה מבטיחה קבלה לתפקיד קרבי או התאמה לשירות.</p>
        </div>
        <div className="flex gap-2 sm:flex-col">
          <LinkButton href="/fitness" icon="route">מצא לי קבוצה</LinkButton>
          <Button variant="ghost" onClick={() => { window.localStorage.setItem(DISMISS_KEY, "1"); listeners.forEach((l) => l()); }}>אולי בהמשך</Button>
        </div>
      </div>
    </Card>
  );
}
