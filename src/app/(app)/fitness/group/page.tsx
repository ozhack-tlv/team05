"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { AvailabilityGrid, BackLink, LevelBadge, SafetyNotice } from "@/components/fitness/parts";
import { Icon } from "@/components/icons";
import { Badge, Button, Card, EmptyState, LinkButton, PageSkeleton, ProgressBar, inputClass } from "@/components/ui";
import { MAX_CHOSEN_SLOTS, slotLabel } from "@/lib/fitness/config";
import { api } from "@/lib/fitness/client";
import { PLANS, sessionFor } from "@/lib/fitness/plans";
import { addDays, dateLabel, dayOfDate, israelNow, sessionsBefore, upcomingSessions } from "@/lib/fitness/schedule";
import type { groupDetail } from "@/lib/server/fitness";
import { cn } from "@/lib/utils";

type Detail = NonNullable<Awaited<ReturnType<typeof groupDetail>>>;

export default function GroupPage() {
  return <Suspense fallback={<PageSkeleton />}><GroupView /></Suspense>;
}

function GroupView() {
  const id = useSearchParams().get("id") ?? "";
  const router = useRouter();
  const [d, setD] = useState<Detail | null>(null);
  const [missing, setMissing] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [availDraft, setAvail] = useState<string[] | null>(null);
  const [votesDraft, setVotes] = useState<string[] | null>(null);
  const [tick, setTick] = useState(0);
  const [lock, setLock] = useState<string[] | null>(null);
  const [announce, setAnnounce] = useState("");
  const [report, setReport] = useState<{ target: string | null; reason: string } | null>(null);

  useEffect(() => {
    let on = true;
    void api<Detail>(`/api/fitness/groups/${id}`).then((r) => { if (!on) return; if (r.ok) setD(r.data); else setMissing(true); });
    return () => { on = false; };
  }, [id, tick]);
  const load = async () => setTick((t) => t + 1);

  const act = async (body: Record<string, unknown>, ok?: string) => {
    setMsg(null);
    const r = await api(`/api/fitness/groups/${id}`, "POST", body);
    if (!r.ok) { setMsg(r.data.message ?? "הפעולה נכשלה."); return false; }
    if (ok) setMsg(ok);
    await load();
    return true;
  };

  const today = israelNow().date;
  const chosen = useMemo(() => d?.group.chosenSlots ?? [], [d]);
  const upcoming = useMemo(() => upcomingSessions(chosen), [chosen]);

  if (missing) return <EmptyState icon="lock" title="הקבוצה לא נמצאה או שאינך חבר/ה בה" text="דשבורד הקבוצה פתוח למשתתפים בלבד." action={<LinkButton href="/fitness">לכל הקבוצות</LinkButton>} />;
  if (!d) return <PageSkeleton />;
  const avail = availDraft ?? d.me.availability;
  const votes = votesDraft ?? d.me.votes;

  const organizer = d.me.role === "organizer";
  const lockedDate = d.group.lockedAt ? israelNow(new Date(d.group.lockedAt)).date : today;
  const next = upcoming[0];
  const sessionNo = next ? sessionsBefore(chosen, lockedDate, next.date) + 1 : 1;
  const rows = d.attendance;
  const countFor = (date: string, f: (r: Detail["attendance"][number]) => boolean) => rows.filter((r) => r.date === date && f(r)).length;
  const mine = (date: string) => rows.find((r) => r.date === date && r.userId === d.members.find((m) => m.isMe)?.id);
  // past sessions of the last week the member can still check in to
  const recent = chosen
    .map((s) => { for (let i = 0; i <= 7; i++) { const dt = addDays(today, -i); if (dayOfDate(dt) === +s.split("-")[0]) return { date: dt, slot: s }; } return null; })
    .filter((x): x is { date: string; slot: string } => !!x)
    .filter((x) => x.date < today || (x.date === today && upcoming.some((u) => u.date === today && u.slot === x.slot) ? false : true))
    .sort((a, b) => b.date.localeCompare(a.date));
  const options = Object.keys(d.slotCounts).sort((a, b) => (d.voteCounts[b] ?? 0) - (d.voteCounts[a] ?? 0) || d.slotCounts[b] - d.slotCounts[a] || a.localeCompare(b, undefined, { numeric: true })).slice(0, 8);
  const lockSel = lock ?? (chosen.length ? chosen : options.slice(0, 1));
  const myAttended = d.members.find((m) => m.isMe)?.attended ?? 0;
  const toggle = (list: string[], s: string, max: number) => (list.includes(s) ? list.filter((x) => x !== s) : list.length >= max ? list : [...list, s]);

  const leave = async () => { if (confirm("לעזוב את הקבוצה?")) { if (await act({ action: "leave" })) router.push("/fitness"); } };

  return (
    <div className="space-y-6">
      <BackLink href="/fitness">כל הקבוצות</BackLink>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">{d.group.name}</h1>
          {d.group.description && <p className="mt-1 max-w-xl text-sm text-muted">{d.group.description}</p>}
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge icon="users">{d.memberCount} משתתפים</Badge><Badge>גילאים {d.group.minAge}–{d.group.maxAge}</Badge><Badge icon="mountain">{d.group.area}</Badge><LevelBadge level={d.group.level} />
            {organizer && <Badge tone="accent" icon="shield">מארגן/ת</Badge>}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setReport({ target: null, reason: "" })}>דיווח על הקבוצה</Button>
          <Button variant="ghost" size="sm" onClick={leave}>עזיבה</Button>
        </div>
      </div>

      {msg && <p className="rounded-xl bg-surface-2 px-4 py-2.5 text-sm" role="status">{msg}</p>}

      {report && (
        <Card className="space-y-3 border-danger/40">
          <h2 className="font-semibold">{report.target ? "דיווח על משתתף/ת" : "דיווח על הקבוצה"}</h2>
          <p className="text-sm text-muted">הדיווח נשמר במערכת. בגרסת הדמו אין צוות שמטפל בו באופן אוטומטי, ולכן במקרה חמור פנו להורה, למורה או ליועץ/ת. במקרה חירום פנו למשטרה (100).</p>
          <textarea className={`${inputClass} min-h-20`} maxLength={500} value={report.reason} onChange={(e) => setReport({ ...report, reason: e.target.value })} aria-label="סיבת הדיווח" placeholder="מה קרה?" />
          <div className="flex gap-2">
            <Button variant="danger" disabled={report.reason.trim().length < 5} onClick={async () => { if (await act({ action: "report", target: report.target, reason: report.reason }, "הדיווח נשמר.")) setReport(null); }}>שליחת דיווח</Button>
            <Button variant="ghost" onClick={() => setReport(null)}>ביטול</Button>
          </div>
        </Card>
      )}

      {/* Next session */}
      <Card className="space-y-3">
        <h2 className="text-lg font-semibold">האימון הבא</h2>
        {next ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xl font-bold">{dateLabel(next.date)} · {next.time}</div>
                <div className="text-sm text-muted">אימון מספר {sessionNo}: {sessionFor(d.group.level, sessionNo).title}</div>
              </div>
              <LinkButton href={`/fitness/session?id=${id}&n=${sessionNo}`} icon="sparkle">לתוכנית האימון</LinkButton>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted">מגיעים: <b className="text-ink">{countFor(next.date, (r) => r.rsvp === "yes")}</b> · לא מגיעים: {countFor(next.date, (r) => r.rsvp === "no")}</span>
              <Button size="sm" variant={mine(next.date)?.rsvp === "yes" ? "primary" : "secondary"} onClick={() => act({ action: "rsvp", date: next.date, rsvp: "yes" })}>אני מגיע/ה</Button>
              <Button size="sm" variant={mine(next.date)?.rsvp === "no" ? "primary" : "secondary"} onClick={() => act({ action: "rsvp", date: next.date, rsvp: "no" })}>לא אוכל</Button>
              {next.date === today && <Button size="sm" variant={mine(next.date)?.attended ? "primary" : "secondary"} icon="check" disabled={!!mine(next.date)?.attended} onClick={() => act({ action: "checkin", date: next.date }, "נרשמה הגעה. כל הכבוד!")}>{mine(next.date)?.attended ? "הגעת" : "הגעתי לאימון"}</Button>}
            </div>
          </>
        ) : (
          <p className="text-sm text-muted">עוד לא נקבע זמן אימון. סמנו זמנים פנויים, הצביעו על הזמן המועדף, ומארגן/ת הקבוצה יקבע/תקבע.</p>
        )}
        {recent.length > 0 && (
          <div className="border-t border-line pt-3">
            <div className="mb-2 text-sm font-medium">אימונים אחרונים</div>
            <ul className="space-y-2">
              {recent.map((r) => {
                const m = mine(r.date);
                return (
                  <li key={r.date} className="flex items-center justify-between gap-2 text-sm">
                    <span>{dateLabel(r.date)}</span>
                    {m?.attended ? <Badge tone="ok" icon="check">הגעת</Badge> : <Button size="sm" variant="secondary" onClick={() => act({ action: "checkin", date: r.date }, "נרשמה הגעה.")}>סימון הגעה</Button>}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </Card>

      {/* Scheduling */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="text-lg font-semibold">הזמנים הפנויים שלי</h2>
          <p className="text-sm text-muted">המספרים מראים כמה חברי קבוצה פנויים בכל זמן.</p>
          <AvailabilityGrid value={avail} onChange={(fn) => setAvail((prev) => fn(prev ?? d.me.availability))} counts={d.slotCounts} total={d.memberCount} />
          <Button size="sm" disabled={avail.length === 0} onClick={() => act({ action: "availability", slots: avail }, "הזמנים נשמרו.")}>שמירת זמנים</Button>
        </Card>

        <Card className="space-y-3">
          <h2 className="text-lg font-semibold">הצעות לזמן אימון</h2>
          {options.length === 0 ? <p className="text-sm text-muted">ברגע שחברי הקבוצה יסמנו זמנים פנויים, יופיעו כאן ההצעות.</p> : (
            <>
              <p className="text-sm text-muted">סמנו את הזמנים שמתאימים לכם. אפשר להצביע על כמה זמנים.</p>
              <ul className="space-y-2">
                {options.map((s) => (
                  <li key={s}>
                    <label className={cn("flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm", votes.includes(s) ? "border-accent bg-accent/10" : "border-line bg-surface-2/50")}>
                      <input type="checkbox" checked={votes.includes(s)} onChange={() => setVotes(toggle(votes, s, 6))} />
                      <span className="flex-1 font-medium">{slotLabel(s)}</span>
                      <span className="text-xs text-muted">{d.slotCounts[s]} מתוך {d.memberCount} פנויים · {d.voteCounts[s] ?? 0} הצבעות</span>
                      {chosen.includes(s) && <Badge tone="ok">נבחר</Badge>}
                    </label>
                  </li>
                ))}
              </ul>
              <Button size="sm" onClick={() => act({ action: "vote", slots: votes }, "ההצבעה נשמרה.")}>שמירת הצבעה</Button>
              {organizer && (
                <div className="space-y-2 border-t border-line pt-3">
                  <div className="text-sm font-medium">קביעת זמני האימון (עד {MAX_CHOSEN_SLOTS} בשבוע)</div>
                  <div className="flex flex-wrap gap-2">
                    {options.map((s) => (
                      <button key={s} type="button" aria-pressed={lockSel.includes(s)} onClick={() => setLock(toggle(lockSel, s, MAX_CHOSEN_SLOTS))} className={cn("rounded-full border px-3 py-1.5 text-xs", lockSel.includes(s) ? "border-accent bg-accent text-bg" : "border-line bg-surface-2/60")}>{slotLabel(s)}</button>
                    ))}
                  </div>
                  <Button size="sm" disabled={lockSel.length === 0} onClick={() => act({ action: "lock", slots: lockSel }, "זמני האימון נקבעו.")}>קביעת זמני אימון</Button>
                </div>
              )}
            </>
          )}
        </Card>
      </div>

      {/* Weekly schedule + plan */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="text-lg font-semibold">לוח שבועי</h2>
          {chosen.length === 0 ? <p className="text-sm text-muted">עוד לא נקבעו זמנים.</p> : (
            <ul className="space-y-2">{chosen.map((s) => <li key={s} className="flex items-center gap-2 text-sm"><Icon name="calendar" className="size-4 text-accent" />{slotLabel(s)}</li>)}</ul>
          )}
          <p className="text-xs text-faint">בין האימונים יש ימי התאוששות. אל תאמנו כל יום.</p>
        </Card>
        <Card className="space-y-3">
          <h2 className="text-lg font-semibold">תוכנית האימונים ({d.group.level === "beginner" ? "מתחילים" : d.group.level === "intermediate" ? "בינוני" : "מתקדמים"})</h2>
          <ol className="space-y-2 text-sm">
            {PLANS[d.group.level].map((t, i) => (
              <li key={t.id} className="flex items-center justify-between rounded-xl bg-surface-2/60 px-3 py-2"><span><b>{i + 1}.</b> {t.title}</span><span className="text-xs text-muted">{t.goal}</span></li>
            ))}
          </ol>
          <p className="text-xs text-faint">התוכנית חוזרת כל שלושה אימונים, מוסיפה נפח בהדרגה, ושבוע רביעי קל יותר להתאוששות.</p>
          <LinkButton href={`/fitness/session?id=${id}&n=${sessionNo}`} size="sm" variant="secondary">לאימון הנוכחי</LinkButton>
        </Card>
      </div>

      {/* Progress */}
      <Card className="space-y-3">
        <h2 className="text-lg font-semibold">נוכחות והתקדמות</h2>
        <div className="text-sm text-muted">אימונים שהתקיימו (עם לפחות נוכחות אחת) ב-60 הימים האחרונים: <b className="text-ink">{d.sessionsHeld}</b></div>
        <div>
          <div className="mb-1 flex justify-between text-sm"><span>ההגעות שלי</span><span>{myAttended} מתוך {Math.max(d.sessionsHeld, myAttended)}</span></div>
          <ProgressBar value={d.sessionsHeld ? (myAttended / Math.max(d.sessionsHeld, myAttended)) * 100 : 0} label="ההגעות שלי" />
        </div>
        <ul className="divide-y divide-line/70 text-sm">
          {d.members.map((m) => <li key={m.id} className="flex items-center justify-between py-2"><span>{m.name}{m.isMe ? " (אני)" : ""}</span><span className="text-muted">{m.attended} הגעות</span></li>)}
        </ul>
      </Card>

      {/* Announcements */}
      <Card className="space-y-3">
        <h2 className="text-lg font-semibold">הודעות הקבוצה</h2>
        {organizer && (
          <div className="space-y-2">
            <textarea className={`${inputClass} min-h-20`} maxLength={500} value={announce} onChange={(e) => setAnnounce(e.target.value)} aria-label="הודעה חדשה" placeholder="למשל: נפגשים ליד הכניסה לפארק. מביאים מים." />
            <Button size="sm" disabled={announce.trim().length < 2} onClick={async () => { if (await act({ action: "announce", body: announce }, "ההודעה פורסמה.")) setAnnounce(""); }}>פרסום הודעה</Button>
          </div>
        )}
        {d.announcements.length === 0 ? <p className="text-sm text-muted">אין הודעות עדיין.</p> : (
          <ul className="space-y-2">{d.announcements.map((a) => <li key={a.id} className="rounded-xl bg-surface-2/60 p-3 text-sm"><div className="whitespace-pre-wrap">{a.body}</div><div className="mt-1 text-xs text-faint">{a.by} · {new Date(a.at).toLocaleDateString("he-IL")}</div></li>)}</ul>
        )}
      </Card>

      {/* Participants and moderation */}
      <Card className="space-y-3">
        <h2 className="text-lg font-semibold">משתתפים וניהול</h2>
        <ul className="divide-y divide-line/70 text-sm">
          {d.members.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <span className="flex items-center gap-2"><Icon name="user" className="size-4 text-accent" />{m.name}{m.role === "organizer" && <Badge tone="accent">מארגן/ת</Badge>}{m.isMe && <Badge>אני</Badge>}</span>
              {!m.isMe && (
                <span className="flex gap-1.5">
                  <Button size="sm" variant="ghost" onClick={() => setReport({ target: m.id, reason: "" })}>דיווח</Button>
                  <Button size="sm" variant="ghost" onClick={async () => { if (confirm(`לחסום את ${m.name}? לא תראו אותו/ה בקבוצה.`)) await act({ action: "block", target: m.id }, "המשתתף/ת נחסם/ה מהתצוגה שלך."); }}>חסימה</Button>
                  {organizer && <Button size="sm" variant="danger" onClick={async () => { if (confirm(`להסיר את ${m.name} מהקבוצה?`)) await act({ action: "remove", target: m.id }, "המשתתף/ת הוסר/ה."); }}>הסרה</Button>}
                </span>
              )}
            </li>
          ))}
        </ul>
        <p className="text-xs text-faint">אין הודעות פרטיות בין משתתפים. שם התצוגה הוא כל מה שמוצג.</p>
      </Card>

      <SafetyNotice />
      <p className="text-center text-xs text-faint"><Link href="/privacy" className="hover:underline">מדיניות הפרטיות</Link></p>
    </div>
  );
}
