"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { RequireProfile } from "@/components/require-profile";
import { useAIStatus } from "@/components/trust";
import { Badge, Button, Card, Chip, LinkButton, Modal, PageHeader } from "@/components/ui";
import { ENGLISH_LEVELS, INTERESTS, LABELS, MATH_LEVELS, SUBJECTS } from "@/lib/data/taxonomy";
import { deleteAccount, logOut, useAuth } from "@/lib/auth/client";
import { actions } from "@/lib/storage/store";
import type { AppState, EnglishLevel, InterestId, MathLevel, ProfileData, SubjectId, User } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

function toggle<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

function QuickEdit({ profile }: { profile: ProfileData }) {
  const [p, setP] = useState(profile);
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const dirty = JSON.stringify(p) !== JSON.stringify(profile);

  const save = () => {
    if (p.interests.length === 0) return setErr("יש לבחור לפחות תחום עניין אחד");
    actions.completeProfile(p);
    setSaved(true);
    setErr(null);
    window.setTimeout(() => setSaved(false), 3000);
  };

  const seg = <T extends string>(opts: { id: T; label: string }[], v: T | null, on: (x: T) => void, label: string) => (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {opts.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={v === o.id} onClick={() => on(o.id)}
          className={cn("min-h-10 rounded-lg border px-3 text-sm", v === o.id ? "border-accent/60 bg-accent/10" : "border-line text-muted hover:text-ink")}>
          {o.label}
        </button>
      ))}
    </div>
  );

  return (
    <Card>
      <h2 className="text-lg font-semibold">עדכון מהיר</h2>
      <p className="mt-1 text-sm text-muted">עדכון תחומי עניין ונתונים לימודיים. השמירה מחשבת מחדש את ההמלצות.</p>
      <div className="mt-5 space-y-5">
        <div>
          <h3 className="mb-2 text-sm font-medium">תחומי עניין</h3>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.filter((i) => i.id !== "other").map((i) => (
              <Chip key={i.id} selected={p.interests.includes(i.id)} onClick={() => setP({ ...p, interests: toggle<InterestId>(p.interests, i.id) })}>{i.label}</Chip>
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb-2 text-sm font-medium">מגמות</h3>
          <div className="flex flex-wrap gap-2">
            {SUBJECTS.filter((x) => x.id !== "other").map((x) => (
              <Chip key={x.id} selected={p.subjects.includes(x.id)} onClick={() => setP({ ...p, subjects: toggle<SubjectId>(p.subjects, x.id) })}>{x.label}</Chip>
            ))}
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <h3 className="mb-2 text-sm font-medium">מתמטיקה</h3>
            {seg<MathLevel>(MATH_LEVELS, p.mathLevel, (mathLevel) => setP({ ...p, mathLevel }), "רמת מתמטיקה")}
          </div>
          <div>
            <h3 className="mb-2 text-sm font-medium">אנגלית</h3>
            {seg<EnglishLevel>(ENGLISH_LEVELS, p.englishLevel, (englishLevel) => setP({ ...p, englishLevel }), "רמת אנגלית")}
          </div>
        </div>
      </div>
      {err && <p className="mt-4 text-sm text-danger" role="alert">{err}</p>}
      <div className="mt-6 flex items-center gap-3">
        <Button onClick={save} disabled={!dirty}>שמירה ועדכון ההמלצות</Button>
        {saved && <span role="status" className="flex items-center gap-1 text-sm text-ok"><Icon name="check" className="size-4" />נשמר. <Link href="/recommendations" className="underline">להמלצות המעודכנות</Link></span>}
      </div>
    </Card>
  );
}

function Settings({ s }: { s: AppState & { user: User } }) {
  const router = useRouter();
  const ai = useAIStatus();
  const auth = useAuth();
  const [deleteError, setDeleteError] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const p = s.user.profile_data;

  const exportData = () => {
    const blob = new Blob([JSON.stringify(s, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pivot-my-data.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHeader title="פרופיל והגדרות" subtitle="ניהול הפרופיל, השאלון והנתונים האישיים שלך." />
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-accent/30 to-blue/30 text-xl font-bold">
                  {s.user.display_name ? s.user.display_name.slice(0, 1) : <Icon name="user" />}
                </div>
                <div>
                  <h2 className="text-lg font-semibold">{s.user.display_name || "ללא שם תצוגה"}</h2>
                  <p className="text-sm text-muted">כיתה {p.grade ? LABELS.grade[p.grade] : "—"} · {LABELS.enlistment[p.enlistment]}</p>
                </div>
              </div>
              <Button variant="secondary" icon="edit" onClick={() => { actions.resetQuestionnaire(false); router.push("/onboarding"); }}>
                עריכת הפרופיל המלא
              </Button>
            </div>
            <dl className="mt-6 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              <div><dt className="text-faint">מגמות</dt><dd>{p.subjects.map((x) => (x === "other" ? p.otherSubject || "אחר" : LABELS.subject[x])).join(", ") || "—"}</dd></div>
              <div><dt className="text-faint">העדפות שירות</dt><dd>{p.servicePrefs.map((x) => LABELS.pref[x]).join(", ") || "—"}</dd></div>
              <div><dt className="text-faint">מיומנויות שדורגו</dt><dd>{Object.keys(p.skills).length} מתוך 9</dd></div>
              <div><dt className="text-faint">עודכן לאחרונה</dt><dd>{formatDate(s.user.updated_at)}</dd></div>
            </dl>
          </Card>

          <QuickEdit key={s.user.updated_at} profile={p} />

          <Card>
            <h2 className="text-lg font-semibold">איפוס השאלון</h2>
            <p className="mt-1 text-sm text-muted">התחלת השאלון מחדש עם תשובות ריקות. הפרופיל והמסלולים הקיימים נשמרים עד שליחת השאלון החדש.</p>
            <Button variant="secondary" icon="refresh" className="mt-4" onClick={() => setConfirmReset(true)}>איפוס והתחלה מחדש</Button>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card>
            <h2 className="flex items-center gap-2 font-semibold"><Icon name="user" className="size-5 text-accent" />חשבון</h2>
            {auth.status === "user" ? (
              <div className="mt-3 text-sm">
                <p className="text-muted">מחובר/ת כ-</p>
                <p className="mt-0.5 truncate font-medium" dir="ltr" style={{ textAlign: "right" }}>{auth.email}</p>
                <Button variant="secondary" size="sm" className="mt-4" onClick={async () => { await logOut(); router.push("/"); }}>התנתקות</Button>
              </div>
            ) : (
              <div className="mt-3 text-sm">
                <p className="text-muted">את/ה משתמש/ת כאורח/ת. צרו חשבון כדי לשמור את ההתקדמות ולהמשיך מכל מכשיר.</p>
                <div className="mt-4 flex gap-2">
                  <LinkButton href="/signup" size="sm">יצירת חשבון</LinkButton>
                  <LinkButton href="/login" size="sm" variant="secondary">התחברות</LinkButton>
                </div>
              </div>
            )}
          </Card>
          <Card>
            <h2 className="flex items-center gap-2 font-semibold"><Icon name="lock" className="size-5 text-accent" />הנתונים שלך</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>• {auth.status === "user" ? "הנתונים שמורים בחשבון שלך ומסונכרנים בין מכשירים." : "כרגע הנתונים נשמרים רק בדפדפן במכשיר זה. צרו חשבון כדי לשמור אותם."}</li>
              <li>• לא נשמרים מספרי זהות, מידע רפואי או כתובת.</li>
              <li>• ניתן להוריד עותק או למחוק הכול בכל רגע.</li>
            </ul>
            <div className="mt-4 flex flex-col gap-2">
              <Button variant="secondary" size="sm" onClick={exportData}>הורדת עותק של הנתונים (JSON)</Button>
              <Button variant="danger" size="sm" icon="trash" onClick={() => setConfirmDelete(true)}>{auth.status === "user" ? "מחיקת החשבון וכל הנתונים" : "מחיקת כל הנתונים"}</Button>
            </div>
            <Link href="/privacy" className="mt-3 inline-block text-xs text-accent hover:underline">להודעת הפרטיות</Link>
          </Card>
          <Card>
            <h2 className="flex items-center gap-2 font-semibold"><Icon name="sparkle" className="size-5 text-accent" />יכולות AI</h2>
            <div className="mt-3 text-sm">
              {ai.loading ? <span className="text-faint">בודק…</span> : ai.available ? (
                <p className="text-muted"><Badge tone="ok">זמין</Badge> <span className="ms-1">ספק: {ai.provider}</span></p>
              ) : (
                <p className="text-muted"><Badge>לא זמין</Badge> <span className="mt-2 block">האפליקציה פועלת עם מנוע התאמה מבוסס חוקים ותבניות מסלול מוגדרות מראש.</span></p>
              )}
            </div>
          </Card>
        </aside>
      </div>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="לאפס את השאלון?">
        <p className="text-muted">השאלון ייפתח מחדש עם תשובות ריקות. ההמלצות והמסלולים הנוכחיים יישארו עד שתשלח/י את השאלון החדש.</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirmReset(false)}>ביטול</Button>
          <Button onClick={() => { actions.resetQuestionnaire(true); setConfirmReset(false); router.push("/onboarding"); }}>איפוס</Button>
        </div>
      </Modal>

      <Modal open={confirmDelete} onClose={() => setConfirmDelete(false)} title="למחוק את כל הנתונים?">
        <p className="text-muted">{auth.status === "user" ? "הפעולה תמחק לצמיתות את החשבון ואת כל הפרופיל, ההמלצות, המסלולים וההתקדמות — בשרת ובמכשיר זה. לא ניתן לבטל." : "הפעולה תמחק לצמיתות את הפרופיל, ההמלצות, המסלולים וההתקדמות שנשמרו במכשיר זה. לא ניתן לבטל."}</p>
        {deleteError && <p className="mt-3 text-sm text-danger" role="alert">המחיקה נכשלה. נסו שוב.</p>}
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirmDelete(false)}>ביטול</Button>
          <Button
            variant="danger"
            icon="trash"
            onClick={async () => {
              if (auth.status === "user") {
                if (!(await deleteAccount())) return setDeleteError(true);
              } else actions.deleteAll();
              setConfirmDelete(false);
              router.push("/");
            }}
          >
            מחיקה לצמיתות
          </Button>
        </div>
      </Modal>
    </>
  );
}

export default function ProfilePage() {
  return <RequireProfile>{(s) => <Settings s={s} />}</RequireProfile>;
}
