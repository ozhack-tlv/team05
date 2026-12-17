"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { DemoNotice, LevelBadge, SafetyNotice, SignInCard } from "@/components/fitness/parts";
import { Icon } from "@/components/icons";
import { Badge, Button, Card, EmptyState, LinkButton, PageSkeleton, inputClass } from "@/components/ui";
import { LEVELS, LEVEL_LABEL, REGIONS, slotLabel, type FitLevel } from "@/lib/fitness/config";
import { api, useFitnessMe } from "@/lib/fitness/client";
import type { GroupSummary } from "@/lib/server/fitness";

export default function FitnessPage() {
  const { loading, unauth, me, reload } = useFitnessMe();
  const [groups, setGroups] = useState<GroupSummary[] | null>(null);
  const [area, setArea] = useState("");
  const [level, setLevel] = useState("");
  const [onlyFit, setOnlyFit] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!me) return;
    let on = true;
    void api<{ groups: GroupSummary[] }>("/api/fitness/groups").then((r) => { if (on && r.ok) setGroups(r.data.groups); });
    return () => { on = false; };
  }, [me, tick]);

  if (loading) return <PageSkeleton />;
  const profile = me?.profile ?? null;

  const join = async (g: GroupSummary) => {
    setBusy(g.id); setError(null);
    const r = await api(`/api/fitness/groups/${g.id}`, "POST", { action: "join" });
    setBusy(null);
    if (!r.ok) { setError(r.data.message ?? "ההצטרפות נכשלה."); return; }
    setTick((t) => t + 1);
    reload();
  };

  const visible = (groups ?? []).filter((g) => (!area || g.area === area) && (!level || g.level === level) && (!onlyFit || (g.match?.eligible && g.match.score >= 50)));
  const mine = (groups ?? []).filter((g) => g.isMember);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">קבוצות כושר קרבי</h1>
          <p className="mt-1 max-w-xl text-sm text-muted">מתאמנים ביחד, באזור שלך ובגיל שלך, ומתקדמים בהדרגה לקראת השירות. הכנה גופנית כללית בלבד, ללא הבטחה לקבלה לתפקיד.</p>
        </div>
        {me && <LinkButton href="/fitness/new" icon="plus">יצירת קבוצה</LinkButton>}
      </div>

      {unauth && <SignInCard />}

      {me && !profile && (
        <Card>
          <h2 className="font-semibold">שלב ראשון: הרשמה קצרה</h2>
          <p className="mt-1 text-sm text-muted">כדי להצטרף לקבוצה או ליצור אחת, נבקש שם תצוגה, גיל, אזור כללי, ניסיון וזמנים פנויים. לא נבקש תעודת זהות, טלפון או כתובת.</p>
          <div className="mt-4"><LinkButton href="/fitness/register">להרשמה</LinkButton></div>
        </Card>
      )}

      {profile && (
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Icon name="user" className="size-4 text-accent" />
            <span className="font-semibold">{profile.displayName}</span>
            <Badge>{profile.area}</Badge>
            <LevelBadge level={profile.level} />
            <Badge tone="warn">גיל מוצהר · דמו</Badge>
          </div>
          <Link href="/fitness/register" className="text-sm text-accent hover:underline">עדכון הרשמה</Link>
        </Card>
      )}

      {me && <DemoNotice compact />}

      {mine.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">הקבוצות שלי</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {mine.map((g) => (
              <Link key={g.id} href={`/fitness/group?id=${g.id}`} className="flex items-center justify-between gap-3 rounded-2xl border border-accent/40 bg-accent/5 p-4 hover:border-accent">
                <div><div className="font-semibold">{g.name}</div><div className="text-xs text-muted">{g.memberCount} משתתפים · {g.area}</div></div>
                <Icon name="route" className="size-5 rotate-180 text-accent" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {me && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="me-2 text-lg font-semibold">חיפוש קבוצה</h2>
            <select aria-label="אזור" value={area} onChange={(e) => setArea(e.target.value)} className={`${inputClass} w-auto`}>
              <option value="">כל האזורים</option>
              {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            <select aria-label="רמה" value={level} onChange={(e) => setLevel(e.target.value)} className={`${inputClass} w-auto`}>
              <option value="">כל הרמות</option>
              {LEVELS.map((l) => <option key={l} value={l}>{LEVEL_LABEL[l]}</option>)}
            </select>
            {profile && (
              <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={onlyFit} onChange={(e) => setOnlyFit(e.target.checked)} /> רק קבוצות שמתאימות לי</label>
            )}
          </div>
          {error && <p className="flex items-center gap-1 text-sm text-danger" role="alert"><Icon name="alert" className="size-4" />{error}</p>}
          {groups === null ? <PageSkeleton /> : visible.length === 0 ? (
            <EmptyState icon="users" title="עוד אין קבוצות שמתאימות לחיפוש" text="אפשר לנקות את הסינון, או ליצור את הקבוצה הראשונה באזור שלך ולהזמין חברים." action={<LinkButton href="/fitness/new" icon="plus">יצירת קבוצה</LinkButton>} />
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {visible.map((g) => <GroupCard key={g.id} g={g} registered={!!profile} busy={busy === g.id} onJoin={() => join(g)} />)}
            </ul>
          )}
        </section>
      )}

      <SafetyNotice />
    </div>
  );
}

function GroupCard({ g, registered, busy, onJoin }: { g: GroupSummary; registered: boolean; busy: boolean; onJoin: () => void }) {
  const times = g.chosenSlots.length ? g.chosenSlots : g.topSlots.map((t) => t.slot);
  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-line bg-surface/80 p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate font-semibold">{g.name}</h3>
          {g.description && <p className="mt-0.5 line-clamp-2 text-sm text-muted">{g.description}</p>}
        </div>
        {g.match?.eligible && <Badge tone={g.match.score >= 70 ? "ok" : "accent"}>התאמה {g.match.score}%</Badge>}
        {g.match && !g.match.eligible && <Badge tone="warn">מחוץ לטווח הגיל</Badge>}
      </div>
      <div className="flex flex-wrap gap-1.5 text-xs">
        <Badge icon="users">{g.memberCount} משתתפים</Badge>
        <Badge>גילאים {g.minAge}–{g.maxAge}</Badge>
        <Badge icon="mountain">{g.area}</Badge>
        <LevelBadge level={g.level as FitLevel} />
      </div>
      <p className="text-sm text-muted">
        <Icon name="calendar" className="me-1 inline size-4" />
        {times.length ? `${g.chosenSlots.length ? "אימונים" : "זמנים מועדפים"}: ${times.map(slotLabel).join(" · ")}` : "עוד לא סומנו זמנים"}
      </p>
      {g.match?.eligible && <p className="text-xs text-faint">{g.match.reasons.join(" · ")}</p>}
      <div className="mt-auto flex gap-2">
        {g.isMember ? (
          <LinkButton href={`/fitness/group?id=${g.id}`} size="sm">לדשבורד הקבוצה</LinkButton>
        ) : registered ? (
          <Button size="sm" onClick={onJoin} disabled={busy || (g.match ? !g.match.eligible : false)}>{busy ? "מצטרפים…" : "הצטרפות לקבוצה"}</Button>
        ) : (
          <LinkButton href="/fitness/register" size="sm" variant="secondary">להרשמה כדי להצטרף</LinkButton>
        )}
      </div>
    </li>
  );
}
