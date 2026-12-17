"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BackLink, DemoNotice, SafetyNotice, SignInCard } from "@/components/fitness/parts";
import { Icon } from "@/components/icons";
import { Button, Card, EmptyState, Field, LinkButton, PageSkeleton, inputClass } from "@/components/ui";
import { FITNESS_MAX_AGE, FITNESS_MIN_AGE, LEVELS, LEVEL_LABEL, REGIONS } from "@/lib/fitness/config";
import { api, useFitnessMe } from "@/lib/fitness/client";

export default function NewGroupPage() {
  const router = useRouter();
  const { loading, unauth, me } = useFitnessMe();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [area, setArea] = useState("");
  const [level, setLevel] = useState("");
  const [minAge, setMinAge] = useState("");
  const [maxAge, setMaxAge] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading) return <PageSkeleton />;
  if (unauth) return <div className="space-y-4"><BackLink href="/fitness">חזרה לקבוצות</BackLink><SignInCard /></div>;
  if (!me?.profile) {
    return <EmptyState icon="user" title="קודם משלימים הרשמה" text="כדי ליצור קבוצה צריך להשלים הרשמה קצרה." action={<LinkButton href="/fitness/register">להרשמה</LinkButton>} />;
  }
  const ages = Array.from({ length: FITNESS_MAX_AGE - FITNESS_MIN_AGE + 1 }, (_, i) => FITNESS_MIN_AGE + i);

  const submit = async () => {
    setBusy(true); setError(null);
    const r = await api<{ id: string }>("/api/fitness/groups", "POST", { name, description, area, level, minAge: +minAge, maxAge: +maxAge });
    setBusy(false);
    if (!r.ok) { setError(r.data.message ?? "יצירת הקבוצה נכשלה."); return; }
    router.push(`/fitness/group?id=${r.data.id}`);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <BackLink href="/fitness">חזרה לקבוצות</BackLink>
      <h1 className="text-2xl font-bold sm:text-3xl">יצירת קבוצת אימון</h1>
      <DemoNotice compact />
      <Card className="space-y-5">
        <Field label="שם הקבוצה" htmlFor="g-name"><input id="g-name" className={inputClass} value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="למשל: ריצת בוקר שרון" /></Field>
        <Field label="תיאור קצר (לא חובה)" hint="מטרה, אווירה, מה מחפשים. בלי פרטי קשר ובלי כתובת." htmlFor="g-desc">
          <textarea id="g-desc" className={`${inputClass} min-h-24`} value={description} maxLength={300} onChange={(e) => setDescription(e.target.value)} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="אזור אימון כללי" htmlFor="g-area">
            <select id="g-area" className={inputClass} value={area} onChange={(e) => setArea(e.target.value)}>
              <option value="">בחירת אזור</option>
              {REGIONS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </Field>
          <Field label="רמת הקבוצה" htmlFor="g-level">
            <select id="g-level" className={inputClass} value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="">בחירת רמה</option>
              {LEVELS.map((l) => <option key={l} value={l}>{LEVEL_LABEL[l]}</option>)}
            </select>
          </Field>
          <Field label="גיל מינימלי" htmlFor="g-min">
            <select id="g-min" className={inputClass} value={minAge} onChange={(e) => setMinAge(e.target.value)}><option value="">בחירה</option>{ages.map((a) => <option key={a}>{a}</option>)}</select>
          </Field>
          <Field label="גיל מקסימלי" htmlFor="g-max">
            <select id="g-max" className={inputClass} value={maxAge} onChange={(e) => setMaxAge(e.target.value)}><option value="">בחירה</option>{ages.map((a) => <option key={a}>{a}</option>)}</select>
          </Field>
        </div>
        <p className="text-xs text-faint">טווח הגילאים חייב לכלול אותך ולהיות רחב עד שלוש שנים. אתה/את תהיה/י מארגן/ת הקבוצה: קובע/ת את זמן האימון ומפרסם/ת הודעות.</p>
        {error && <p className="flex items-center gap-1 text-sm text-danger" role="alert"><Icon name="alert" className="size-4" />{error}</p>}
        <Button size="lg" className="w-full" onClick={submit} disabled={busy || !name || !area || !level || !minAge || !maxAge}>{busy ? "יוצרים…" : "יצירת הקבוצה"}</Button>
      </Card>
      <SafetyNotice />
    </div>
  );
}
