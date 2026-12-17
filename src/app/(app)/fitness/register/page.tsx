"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AvailabilityGrid, BackLink, DemoNotice, SignInCard } from "@/components/fitness/parts";
import { Icon } from "@/components/icons";
import { Button, Card, Field, PageSkeleton, inputClass } from "@/components/ui";
import { ADULT_AGE, FITNESS_MAX_AGE, FITNESS_MIN_AGE, LEVELS, LEVEL_HINT, LEVEL_LABEL, REGIONS, ageEligible, ageFrom, type FitLevel } from "@/lib/fitness/config";
import { api, useFitnessMe, type MeInfo } from "@/lib/fitness/client";
import { cn } from "@/lib/utils";

const MONTHS = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];

export default function RegisterPage() {
  const { loading, unauth, me } = useFitnessMe();
  if (loading) return <PageSkeleton />;
  if (unauth) return <div className="space-y-4"><BackLink href="/fitness">חזרה לקבוצות</BackLink><SignInCard /></div>;
  return <RegisterForm profile={me?.profile ?? null} />;
}

function RegisterForm({ profile }: { profile: MeInfo["profile"] }) {
  const router = useRouter();
  const nowY = new Date().getFullYear();
  const [name, setName] = useState(profile?.displayName ?? "");
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [area, setArea] = useState(profile?.area ?? "");
  const [level, setLevel] = useState<FitLevel | "">(profile?.level ?? "");
  const [slots, setSlots] = useState<string[]>(profile?.availability ?? []);
  const [consent, setConsent] = useState(profile?.guardianConsent ?? false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const age = year && month ? ageFrom(+year, +month) : null;
  const eligible = age !== null && ageEligible(age);
  const minor = age !== null && age < ADULT_AGE;

  const submit = async () => {
    setBusy(true); setError(null);
    const r = await api("/api/fitness/register", "POST", { displayName: name, birthYear: +year, birthMonth: +month, area, level, availability: slots, guardianConsent: consent });
    setBusy(false);
    if (!r.ok) { setError(r.data.message ?? "ההרשמה נכשלה."); return; }
    router.push("/fitness");
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <BackLink href="/fitness">חזרה לקבוצות</BackLink>
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">הרשמה לקבוצות כושר קרבי</h1>
        <p className="mt-1 text-sm text-muted">שלוש דקות. לא מבקשים תעודת זהות, טלפון או כתובת. אחרים יראו רק את שם התצוגה, הרמה והאזור הכללי.</p>
      </div>
      <DemoNotice />

      <Card className="space-y-5">
        <Field label="שם תצוגה" hint="אפשר כינוי או שם פרטי בלבד." htmlFor="f-name">
          <input id="f-name" className={inputClass} value={name} maxLength={30} onChange={(e) => setName(e.target.value)} autoComplete="off" />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="חודש לידה" htmlFor="f-month">
            <select id="f-month" className={inputClass} value={month} onChange={(e) => setMonth(e.target.value)}>
              <option value="">בחירה</option>
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </Field>
          <Field label="שנת לידה" htmlFor="f-year">
            <select id="f-year" className={inputClass} value={year} onChange={(e) => setYear(e.target.value)}>
              <option value="">בחירה</option>
              {Array.from({ length: 12 }, (_, i) => nowY - 12 - i).map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </Field>
        </div>
        {age !== null && (
          <p className={cn("flex items-center gap-1 text-sm", eligible ? "text-ok" : "text-danger")} role="status">
            <Icon name={eligible ? "check" : "alert"} className="size-4" />
            {eligible ? `גיל מוצהר: ${age}. מתאים לקבוצות.` : `הקבוצות מיועדות לגילאי ${FITNESS_MIN_AGE}–${FITNESS_MAX_AGE}.`}
          </p>
        )}

        <Field label="אזור כללי" hint="אזור רחב בלבד, לא כתובת." htmlFor="f-area">
          <select id="f-area" className={inputClass} value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="">בחירת אזור</option>
            {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </Field>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">ניסיון באימונים</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {LEVELS.map((l) => (
              <button key={l} type="button" aria-pressed={level === l} onClick={() => setLevel(l)} className={cn("rounded-xl border p-3 text-start text-sm transition-colors", level === l ? "border-accent bg-accent/10" : "border-line bg-surface-2/50 hover:border-line-strong")}>
                <div className="font-semibold">{LEVEL_LABEL[l]}</div>
                <div className="mt-0.5 text-xs text-muted">{LEVEL_HINT[l]}</div>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="space-y-2">
          <div className="text-sm font-medium">ימים ושעות שבהם אפשר להתאמן</div>
          <p className="text-xs text-faint">סמנו את כל הזמנים שמתאימים. אפשר לשנות בכל רגע.</p>
          <AvailabilityGrid value={slots} onChange={setSlots} />
        </div>

        {minor && (
          <label className="flex items-start gap-3 rounded-xl border border-warn/40 bg-warn/10 p-3 text-sm">
            <input type="checkbox" className="mt-1" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>אני מאשר/ת שהורה או אפוטרופוס שלי יודע/ת על ההשתתפות בקבוצות אימון ומאשר/ת אותה. (בגרסת הדמו זה סימון בלבד ולא נבדק.)</span>
          </label>
        )}

        {error && <p className="flex items-center gap-1 text-sm text-danger" role="alert"><Icon name="alert" className="size-4" />{error}</p>}
        <Button size="lg" className="w-full" onClick={submit} disabled={busy || !name || !eligible || !area || !level || slots.length === 0 || (minor && !consent)}>
          {busy ? "שומרים…" : "שמירת ההרשמה"}
        </Button>
      </Card>
    </div>
  );
}
