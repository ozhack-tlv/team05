"use client";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { Badge, Card, LinkButton } from "@/components/ui";
import { DAYS, SLOT_TIMES, slotId } from "@/lib/fitness/config";
import { cn } from "@/lib/utils";

/** Always-visible notice about what the demo does and does not do. */
export function DemoNotice({ compact }: { compact?: boolean }) {
  return (
    <div className="rounded-2xl border border-warn/40 bg-warn/10 p-4 text-sm" role="note">
      <div className="flex items-center gap-2 font-semibold"><Icon name="alert" className="size-4 text-warn" /> גרסת דמו של אימות גיל</div>
      <p className="mt-1 text-muted">
        הגיל מוצהר על ידי המשתמש/ת ואינו מאומת מול גורם חיצוני, ואישור ההורים הוא סימון בלבד. אימות זהות אמיתי דורש ספק אימות מאובטח, והוא לא מחובר כרגע.
        {!compact && " PIVOT לא מבקשת ולא שומרת מספר תעודת זהות, מסמכים, טלפון או כתובת מדויקת."}
      </p>
    </div>
  );
}

export function SignInCard() {
  return (
    <Card className="text-center">
      <Icon name="lock" className="mx-auto size-8 text-accent" />
      <h2 className="mt-3 text-lg font-semibold">כדי להשתמש בקבוצות צריך חשבון PIVOT</h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted">החשבון שומר את ההרשמה והקבוצות שלך בצורה מאובטחת. ההרשמה בחינם ובלי תעודת זהות.</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <LinkButton href="/login">התחברות</LinkButton>
        <LinkButton href="/signup" variant="secondary">יצירת חשבון</LinkButton>
      </div>
    </Card>
  );
}

export function SafetyNotice() {
  return (
    <div className="rounded-2xl border border-line bg-surface-2/60 p-4 text-sm text-muted">
      <div className="mb-1 flex items-center gap-2 font-semibold text-ink"><Icon name="shield" className="size-4 text-accent" /> בטיחות ופרטיות</div>
      <ul className="list-disc space-y-1 ps-5">
        <li>אין הודעות פרטיות בין משתתפים, ואף פרט קשר לא נחשף. רואים רק שם תצוגה.</li>
        <li>נפגשים במקומות ציבוריים ובשעות מוכרות, ומעדכנים את ההורים. מומלץ שמדריך/ה בוגר/ת או מורה לחינוך גופני יכירו את הקבוצה.</li>
        <li>השתתפות היא הכנה גופנית כללית. היא אינה מבטיחה קבלה לתפקיד קרבי ואינה קשורה לצה״ל.</li>
      </ul>
    </div>
  );
}

/** 7 days × 6 times toggle grid. `counts` adds how many members can attend each slot. */
export function AvailabilityGrid({ value, onChange, counts, total, disabled }: { value: string[]; onChange?: (update: (prev: string[]) => string[]) => void; counts?: Record<string, number>; total?: number; disabled?: boolean }) {
  const set = new Set(value);
  const toggle = (s: string) => {
    if (!onChange || disabled) return;
    onChange((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  };
  return (
    <div className="overflow-x-auto" role="group" aria-label="זמני אימון זמינים">
      <table className="w-full min-w-[420px] border-separate border-spacing-1 text-center text-xs">
        <thead>
          <tr>
            <th className="w-16" />
            {SLOT_TIMES.map((t) => <th key={t} className="font-medium text-muted">{t}</th>)}
          </tr>
        </thead>
        <tbody>
          {DAYS.map((d, di) => (
            <tr key={d}>
              <th className="pe-2 text-start font-medium text-muted">{d}</th>
              {SLOT_TIMES.map((t) => {
                const s = slotId(di, t);
                const on = set.has(s);
                const c = counts?.[s] ?? 0;
                return (
                  <td key={s}>
                    <button
                      type="button"
                      aria-pressed={on}
                      aria-label={`יום ${d} ${t}${on ? ", סומן" : ""}${c ? `, ${c} פנויים` : ""}`}
                      onClick={() => toggle(s)}
                      disabled={disabled}
                      className={cn(
                        "grid h-10 w-full place-items-center rounded-lg border text-[11px] font-medium transition-colors",
                        on ? "border-accent bg-accent text-bg" : "border-line bg-surface-2/60 text-faint hover:border-line-strong",
                        !on && c > 0 && "border-accent/40 bg-accent/10 text-accent",
                      )}
                    >
                      {c > 0 ? `${c}${total ? `/${total}` : ""}` : on ? <Icon name="check" className="size-4" /> : ""}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LevelBadge({ level }: { level: "beginner" | "intermediate" | "advanced" }) {
  const label = { beginner: "מתחילים", intermediate: "בינוני", advanced: "מתקדמים" }[level];
  return <Badge tone={level === "advanced" ? "warn" : level === "intermediate" ? "blue" : "ok"} icon="target">{label}</Badge>;
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><Icon name="route" className="size-4" />{children}</Link>;
}
