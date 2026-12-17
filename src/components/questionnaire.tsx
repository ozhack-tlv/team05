"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ENGLISH_LEVELS,
  ENLISTMENT,
  EXPERIENCE,
  EXTRA_ACADEMIC,
  GRADES,
  INTERESTS,
  LABELS,
  MATH_LEVELS,
  SERVICE_PREFS,
  SKILLS,
  SKILL_LEVEL_LABELS,
  SUBJECTS,
} from "@/lib/data/taxonomy";
import { actions, emptyProfile, usePivotState } from "@/lib/storage/store";
import type { ProfileData, SkillId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./icons";
import { Button, Card, Chip, Field, PageSkeleton, ProgressBar, inputClass } from "./ui";

const STEPS = [
  { title: "קצת עליך", subtitle: "כמה פרטים בסיסיים. אין צורך בשם מלא או בפרטים מזהים." },
  { title: "רקע לימודי", subtitle: "מגמות ורמות לימוד עוזרות להבין אילו תחומים קרובים אליך." },
  { title: "תחומי עניין", subtitle: "מה מסקרן אותך? אפשר לבחור כמה שרוצים." },
  { title: "הערכת מיומנויות", subtitle: "דרג/י את עצמך בכנות. זה אופציונלי — אפשר לדלג על כל מיומנות." },
  { title: "העדפות שירות וניסיון", subtitle: "באיזו סביבה היית רוצה לשרת, ומה כבר עשית?" },
  { title: "סיכום", subtitle: "בדוק/י שהכול נכון לפני שנפיק את ההמלצות." },
] as const;

type Errors = Partial<Record<string, string>>;

function validate(step: number, d: ProfileData): Errors {
  const e: Errors = {};
  if (step === 0 && !d.grade) e.grade = "יש לבחור כיתה";
  if (step === 1) {
    if (!d.mathLevel) e.mathLevel = "יש לבחור רמה (אפשר ״עוד לא ידוע״)";
    if (!d.englishLevel) e.englishLevel = "יש לבחור רמה (אפשר ״עוד לא ידוע״)";
    if (d.subjects.includes("other") && !d.otherSubject.trim()) e.otherSubject = "מה המגמה הנוספת?";
  }
  if (step === 2) {
    if (d.interests.length === 0) e.interests = "יש לבחור לפחות תחום עניין אחד";
    else if (d.interests.length === 1 && d.interests[0] === "other" && !d.otherInterest.trim())
      e.otherInterest = "ספר/י במילה מה מעניין אותך";
  }
  if (step === 3 && d.includeFitness && !d.fitness) e.fitness = "בחר/י דירוג או בטל/י את הסימון";
  if (step === 4 && d.servicePrefs.length === 0) e.servicePrefs = "יש לבחור לפחות העדפה אחת";
  return e;
}

function toggle<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

export function Questionnaire() {
  const s = usePivotState();
  const router = useRouter();
  const [errors, setErrors] = useState<Errors>({});
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The stored draft is the single source of truth (survives reloads and stays
  // in sync if it is reset from another page). Create it on first visit.
  const hasDraft = !!s?.draft;
  useEffect(() => {
    if (s && !s.draft) actions.startDraft();
  }, [s]);

  if (!s || !s.draft || !hasDraft) return <PageSkeleton />;

  const data: ProfileData = { ...emptyProfile(), ...s.draft.data };
  const step = Math.min(s.draft.step, STEPS.length - 1);
  const isEdit = !!s.user;

  const update = (patch: Partial<ProfileData> | ((d: ProfileData) => Partial<ProfileData>)) => {
    const next = actions.patchDraft(patch);
    if (next && Object.keys(errors).length) setErrors(validate(step, next));
  };

  const go = (to: number) => {
    setErrors({});
    actions.setDraftStep(to);
    window.scrollTo({ top: 0, behavior: "smooth" });
    requestAnimationFrame(() => headingRef.current?.focus());
  };

  const next = () => {
    const e = validate(step, data);
    setErrors(e);
    if (Object.keys(e).length) return;
    go(step + 1);
  };

  const submit = () => {
    for (let i = 0; i < STEPS.length - 1; i++) {
      const e = validate(i, data);
      if (Object.keys(e).length) {
        go(i);
        setErrors(e);
        return;
      }
    }
    actions.completeProfile(data);
    router.push("/recommendations");
  };

  const pct = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="animate-fade-up">
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-muted">
            שלב {step + 1} מתוך {STEPS.length}
          </span>
          {isEdit && <span className="text-xs text-accent">עריכת פרופיל קיים</span>}
        </div>
        <ProgressBar value={pct} label="התקדמות בשאלון" />
        <ol className="mt-3 hidden gap-1 sm:flex" aria-label="שלבי השאלון">
          {STEPS.map((st, i) => (
            <li key={st.title} className="flex-1">
              <button
                type="button"
                disabled={i > step}
                onClick={() => go(i)}
                className={cn(
                  "w-full truncate text-start text-xs",
                  i === step ? "font-medium text-ink" : i < step ? "text-muted hover:text-ink" : "text-faint",
                )}
                aria-current={i === step ? "step" : undefined}
              >
                {st.title}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <Card className="sm:p-8">
        <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold outline-none">
          {STEPS[step].title}
        </h1>
        <p className="mt-1.5 text-muted">{STEPS[step].subtitle}</p>

        <div className="mt-8 space-y-7">
          {step === 0 && <StepBasics data={data} update={update} errors={errors} />}
          {step === 1 && <StepStudies data={data} update={update} errors={errors} />}
          {step === 2 && <StepInterests data={data} update={update} errors={errors} />}
          {step === 3 && <StepSkills data={data} update={update} errors={errors} />}
          {step === 4 && <StepPrefs data={data} update={update} errors={errors} />}
          {step === 5 && <StepReview data={data} goTo={go} />}
        </div>

        <div className="mt-10 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:justify-between">
          <Button variant="secondary" onClick={() => go(step - 1)} disabled={step === 0} icon="arrowRight">
            חזרה
          </Button>
          {step < STEPS.length - 1 ? (
            <Button onClick={next} className="flex-row-reverse" icon="arrowLeft">
              המשך
            </Button>
          ) : (
            <Button onClick={submit} icon="sparkle">
              {isEdit ? "שמירה ועדכון ההמלצות" : "לקבלת ההמלצות שלי"}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

interface StepProps {
  data: ProfileData;
  update: (p: Partial<ProfileData> | ((d: ProfileData) => Partial<ProfileData>)) => void;
  errors: Errors;
}

function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: T; label: string }[];
  value: T | null;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            "min-h-11 rounded-xl border px-3 py-2 text-sm transition-colors",
            value === o.id ? "border-accent/60 bg-accent/10 font-medium text-ink" : "border-line bg-surface-2/60 text-muted hover:border-line-strong hover:text-ink",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function StepBasics({ data, update, errors }: StepProps) {
  return (
    <>
      <Field label="שם תצוגה (רשות)" hint="איך לפנות אליך? אפשר להשאיר ריק." htmlFor="displayName">
        <input
          id="displayName"
          className={inputClass}
          value={data.displayName}
          maxLength={40}
          autoComplete="given-name"
          placeholder="למשל: נועה"
          onChange={(e) => update({ displayName: e.target.value })}
        />
      </Field>
      <Field label="באיזו כיתה את/ה?" error={errors.grade}>
        <Segmented label="כיתה" options={GRADES} value={data.grade} onChange={(grade) => update({ grade })} />
      </Field>
      <Field label="מתי בערך מתוכנן הגיוס? (רשות)">
        <Segmented label="מועד גיוס משוער" options={ENLISTMENT} value={data.enlistment} onChange={(enlistment) => update({ enlistment })} />
      </Field>
    </>
  );
}

function StepStudies({ data, update, errors }: StepProps) {
  return (
    <>
      <Field label="מגמות ומקצועות" hint="בחר/י את כל מה שרלוונטי. אפשר גם לא לבחור.">
        <div className="flex flex-wrap gap-2">
          {SUBJECTS.map((x) => (
            <Chip key={x.id} selected={data.subjects.includes(x.id)} onClick={() => update((d) => ({ subjects: toggle(d.subjects, x.id) }))}>
              {x.label}
            </Chip>
          ))}
        </div>
      </Field>
      {data.subjects.includes("other") && (
        <Field label="מגמה נוספת" htmlFor="otherSubject" error={errors.otherSubject}>
          <input id="otherSubject" className={inputClass} maxLength={80} value={data.otherSubject} onChange={(e) => update({ otherSubject: e.target.value })} />
        </Field>
      )}
      <Field label="רמת לימוד במתמטיקה" error={errors.mathLevel}>
        <Segmented label="רמת מתמטיקה" options={MATH_LEVELS} value={data.mathLevel} onChange={(mathLevel) => update({ mathLevel })} />
      </Field>
      <Field label="רמת אנגלית" error={errors.englishLevel}>
        <Segmented label="רמת אנגלית" options={ENGLISH_LEVELS} value={data.englishLevel} onChange={(englishLevel) => update({ englishLevel })} />
      </Field>
      <Field label="תחומי עניין לימודיים נוספים (רשות)">
        <div className="flex flex-wrap gap-2">
          {EXTRA_ACADEMIC.map((x) => (
            <Chip key={x.id} selected={data.extraAcademic.includes(x.id)} onClick={() => update((d) => ({ extraAcademic: toggle(d.extraAcademic, x.id) }))}>
              {x.label}
            </Chip>
          ))}
        </div>
      </Field>
    </>
  );
}

function StepInterests({ data, update, errors }: StepProps) {
  return (
    <>
      <div>
        <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="תחומי עניין">
          {INTERESTS.map((x) => (
            <Chip key={x.id} icon={x.icon as IconName} selected={data.interests.includes(x.id)} onClick={() => update((d) => ({ interests: toggle(d.interests, x.id) }))}>
              {x.label}
            </Chip>
          ))}
        </div>
        {errors.interests && (
          <p className="mt-2 flex items-center gap-1 text-sm text-danger" role="alert">
            <Icon name="alert" className="size-4" /> {errors.interests}
          </p>
        )}
      </div>
      {data.interests.includes("other") && (
        <Field label="אילו תחומים נוספים?" htmlFor="otherInterest" error={errors.otherInterest}>
          <input id="otherInterest" className={inputClass} maxLength={80} value={data.otherInterest} onChange={(e) => update({ otherInterest: e.target.value })} placeholder="למשל: צילום, מוזיקה, ים" />
        </Field>
      )}
    </>
  );
}

function RatingRow({ label, hint, value, onChange }: { label: string; hint?: string; value: number | undefined; onChange: (v: number | undefined) => void }) {
  return (
    <div className="rounded-xl border border-line bg-surface-2/40 p-3.5">
      <div className="mb-2.5 flex items-start justify-between gap-3">
        <div>
          <div className="font-medium">{label}</div>
          {hint && <div className="text-xs text-faint">{hint}</div>}
        </div>
        <span className={cn("shrink-0 text-xs", value ? "text-accent" : "text-faint")}>{value ? SKILL_LEVEL_LABELS[value] : "לא דורג"}</span>
      </div>
      <div role="radiogroup" aria-label={label} className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} — ${SKILL_LEVEL_LABELS[n]}`}
            onClick={() => onChange(value === n ? undefined : n)}
            className={cn(
              "h-10 flex-1 rounded-lg border text-sm font-medium tabular-nums transition-colors",
              value !== undefined && n <= value ? "border-accent/50 bg-accent/15 text-ink" : "border-line bg-bg/40 text-faint hover:text-ink",
            )}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

function StepSkills({ data, update, errors }: StepProps) {
  const setSkill = (id: SkillId, v: number | undefined) =>
    update((d) => {
      const skills = { ...d.skills };
      if (v === undefined) delete skills[id];
      else skills[id] = v;
      return { skills };
    });
  return (
    <>
      <p className="-mt-3 text-sm text-faint">1 = מתחיל/ה, 5 = חזק/ה מאוד. לחיצה חוזרת על אותו מספר מבטלת את הדירוג.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {SKILLS.map((sk) => (
          <RatingRow key={sk.id} label={sk.label} hint={sk.hint} value={data.skills[sk.id]} onChange={(v) => setSkill(sk.id, v)} />
        ))}
      </div>
      <div className="rounded-xl border border-dashed border-line p-4">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            className="mt-1 size-4 accent-[var(--color-accent)]"
            checked={data.includeFitness}
            onChange={(e) => update({ includeFitness: e.target.checked, fitness: e.target.checked ? data.fitness : null })}
          />
          <span>
            <span className="font-medium">להוסיף הערכה עצמית של כושר גופני (רשות)</span>
            <span className="block text-xs text-faint">משמש רק כדי לכייל המלצות לתפקידים פעילים. איננו מבקשים מידע רפואי.</span>
          </span>
        </label>
        {data.includeFitness && (
          <div className="mt-3">
            <RatingRow label="כושר גופני" value={data.fitness ?? undefined} onChange={(v) => update({ fitness: v ?? null })} />
            {errors.fitness && <p className="mt-2 text-sm text-danger" role="alert">{errors.fitness}</p>}
          </div>
        )}
      </div>
    </>
  );
}

function StepPrefs({ data, update, errors }: StepProps) {
  return (
    <>
      <div>
        <h2 className="mb-3 text-sm font-medium">סביבת שירות מועדפת</h2>
        <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="העדפות שירות">
          {SERVICE_PREFS.map((x) => (
            <button
              key={x.id}
              type="button"
              role="checkbox"
              aria-checked={data.servicePrefs.includes(x.id)}
              onClick={() => update((d) => ({ servicePrefs: toggle(d.servicePrefs, x.id) }))}
              className={cn(
                "rounded-xl border p-3.5 text-start transition-colors",
                data.servicePrefs.includes(x.id) ? "border-accent/60 bg-accent/10" : "border-line bg-surface-2/50 hover:border-line-strong",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">{x.label}</span>
                {data.servicePrefs.includes(x.id) && <Icon name="check" className="size-4 text-accent" />}
              </div>
              <div className="mt-0.5 text-xs text-faint">{x.hint}</div>
            </button>
          ))}
        </div>
        {errors.servicePrefs && (
          <p className="mt-2 flex items-center gap-1 text-sm text-danger" role="alert">
            <Icon name="alert" className="size-4" /> {errors.servicePrefs}
          </p>
        )}
      </div>
      <Field label="ניסיון ופעילויות (רשות)" hint="פעילויות שעשית או עושה — עוזר להבין במה כבר התנסית.">
        <div className="flex flex-wrap gap-2">
          {EXPERIENCE.map((x) => (
            <Chip key={x.id} selected={data.experience.includes(x.id)} onClick={() => update((d) => ({ experience: toggle(d.experience, x.id) }))}>
              {x.label}
            </Chip>
          ))}
        </div>
      </Field>
    </>
  );
}

function ReviewRow({ title, value, onEdit }: { title: string; value: string; onEdit: () => void }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line/70 py-3.5 last:border-0">
      <div className="min-w-0">
        <div className="text-sm text-faint">{title}</div>
        <div className="mt-0.5">{value || <span className="text-faint">לא צוין</span>}</div>
      </div>
      <button type="button" onClick={onEdit} className="shrink-0 rounded-lg px-2 py-1 text-sm text-accent hover:bg-accent/10" aria-label={`עריכת ${title}`}>
        עריכה
      </button>
    </div>
  );
}

function StepReview({ data, goTo }: { data: ProfileData; goTo: (s: number) => void }) {
  const rated = (Object.entries(data.skills) as [SkillId, number][]).map(([k, v]) => `${LABELS.skill[k]} (${v})`);
  const subj = data.subjects.map((x) => (x === "other" ? data.otherSubject || "אחר" : LABELS.subject[x]));
  const ints = data.interests.map((x) => (x === "other" ? data.otherInterest || "אחר" : LABELS.interest[x]));
  return (
    <div>
      <ReviewRow title="שם וכיתה" value={[data.displayName, data.grade && `כיתה ${LABELS.grade[data.grade]}`].filter(Boolean).join(" · ")} onEdit={() => goTo(0)} />
      <ReviewRow title="מגמות" value={subj.join(", ")} onEdit={() => goTo(1)} />
      <ReviewRow
        title="מתמטיקה ואנגלית"
        value={[data.mathLevel && `מתמטיקה: ${LABELS.math[data.mathLevel]}`, data.englishLevel && `אנגלית: ${LABELS.english[data.englishLevel]}`].filter(Boolean).join(" · ")}
        onEdit={() => goTo(1)}
      />
      <ReviewRow title="תחומי עניין" value={ints.join(", ")} onEdit={() => goTo(2)} />
      <ReviewRow title="מיומנויות שדורגו" value={rated.join(", ")} onEdit={() => goTo(3)} />
      <ReviewRow title="העדפות שירות" value={data.servicePrefs.map((x) => LABELS.pref[x]).join(", ")} onEdit={() => goTo(4)} />
      <ReviewRow title="ניסיון" value={data.experience.map((x) => LABELS.experience[x]).join(", ")} onEdit={() => goTo(4)} />
      <p className="mt-5 flex items-start gap-2 rounded-xl bg-surface-2/50 p-3.5 text-sm text-muted">
        <Icon name="info" className="mt-0.5 size-4 shrink-0 text-accent" />
        ההמלצות יופקו על ידי מנוע התאמה שקוף. הן מיועדות להכוונה בלבד ואינן מבטיחות זימון, קבלה או שיבוץ.
      </p>
    </div>
  );
}
