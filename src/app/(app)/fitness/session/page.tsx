"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { BackLink, LevelBadge } from "@/components/fitness/parts";
import { Icon } from "@/components/icons";
import { Badge, Card, EmptyState, LinkButton, PageSkeleton } from "@/components/ui";
import { api } from "@/lib/fitness/client";
import type { FitLevel } from "@/lib/fitness/config";
import { SAFETY, sessionFor, type Block, type Exercise } from "@/lib/fitness/plans";

function amount(e: Exercise) {
  const dose = e.seconds ? (e.seconds >= 120 ? `${Math.round(e.seconds / 60)} דקות` : `${e.seconds} שניות`) : e.reps ? `${e.reps} חזרות` : "";
  return e.sets ? `${e.sets} סטים × ${dose}` : dose;
}

function BlockCard({ b }: { b: Block }) {
  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">{b.title}</h2><Badge icon="clock">{b.minutes} דקות</Badge></div>
      <ul className="space-y-3">
        {b.items.map((e) => (
          <li key={e.name} className="rounded-xl bg-surface-2/60 p-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">{e.name}</span><span className="text-accent">{amount(e)}</span></div>
            <p className="mt-1 text-muted">{e.how}</p>
            {e.rest > 0 && <p className="mt-1 text-xs text-faint">מנוחה בין סטים: {e.rest} שניות</p>}
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function SessionPage() {
  return <Suspense fallback={<PageSkeleton />}><SessionView /></Suspense>;
}

function SessionView() {
  const params = useSearchParams();
  const id = params.get("id") ?? "";
  const num = Math.max(1, Math.min(500, parseInt(params.get("n") ?? "1", 10) || 1));
  const [level, setLevel] = useState<FitLevel | null>(null);
  const [name, setName] = useState("");
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    void (async () => {
      const r = await api<{ group: { level: FitLevel; name: string } }>(`/api/fitness/groups/${id}`);
      if (r.ok) { setLevel(r.data.group.level); setName(r.data.group.name); } else setMissing(true);
    })();
  }, [id]);

  if (missing) return <EmptyState icon="lock" title="אין גישה לתוכנית" text="התוכנית פתוחה לחברי הקבוצה בלבד." action={<LinkButton href="/fitness">לקבוצות</LinkButton>} />;
  if (!level) return <PageSkeleton />;
  const s = sessionFor(level, num);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <BackLink href={`/fitness/group?id=${id}`}>חזרה לקבוצה {name}</BackLink>
      <div>
        <div className="flex flex-wrap items-center gap-2"><Badge tone="accent">אימון {num}</Badge><Badge>שבוע {s.week}</Badge><LevelBadge level={level} />{s.recovery && <Badge tone="ok">שבוע התאוששות</Badge>}</div>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{s.title}</h1>
        <p className="mt-1 text-muted">מטרת האימון: {s.goal}</p>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted"><Icon name="clock" className="size-4" /> משך משוער: כ-{s.minutes} דקות</p>
      </div>
      <BlockCard b={s.warmup} />
      <BlockCard b={s.main} />
      <BlockCard b={s.cooldown} />
      <Card className="space-y-2 border-warn/40 bg-warn/5">
        <h2 className="flex items-center gap-2 font-semibold"><Icon name="alert" className="size-4 text-warn" /> בטיחות</h2>
        <ul className="list-disc space-y-1 ps-5 text-sm text-muted">{SAFETY.map((t) => <li key={t}>{t}</li>)}</ul>
      </Card>
      <div className="flex justify-between text-sm">
        {num > 1 ? <Link className="text-accent hover:underline" href={`/fitness/session?id=${id}&n=${num - 1}`}>האימון הקודם</Link> : <span />}
        <Link className="text-accent hover:underline" href={`/fitness/session?id=${id}&n=${num + 1}`}>האימון הבא</Link>
      </div>
    </div>
  );
}
