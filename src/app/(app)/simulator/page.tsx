"use client";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { Badge, Button, Card, PageHeader, PageSkeleton } from "@/components/ui";
import { getRole } from "@/lib/data/roles";
import { AREAS, PATHS, type PrepPath, type SimArea } from "@/lib/data/simulator";
import { LABELS, SKILLS } from "@/lib/data/taxonomy";
import { actions, usePivotState } from "@/lib/storage/store";
import type { ProfileData, SkillId } from "@/lib/types";
import { cn } from "@/lib/utils";

const MAX_COMPARE = 3;

function closeness(path: PrepPath, p: ProfileData | undefined): string | null {
  if (!p) return null;
  const subj = path.fitsSubjects.filter((s) => p.subjects.includes(s)).map((s) => LABELS.subject[s]);
  const exp = path.fitsExperience.filter((e) => p.experience.includes(e)).map((e) => LABELS.experience[e]);
  const all = [...subj, ...exp];
  return all.length ? `קרוב למה שכבר עשית: ${all.join(", ")}` : null;
}

function Dots({ n }: { n: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${n} מתוך 3`}>
      {[1, 2, 3].map((i) => <span key={i} className={cn("size-2 rounded-full", i <= n ? "bg-accent" : "bg-line")} />)}
    </span>
  );
}

function PathCard({ path, selected, onToggle, disabled, note }: { path: PrepPath; selected: boolean; onToggle: () => void; disabled: boolean; note: string | null }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled && !selected}
      aria-pressed={selected}
      className={cn(
        "relative flex h-full w-full flex-col rounded-[var(--radius-card)] border p-4 text-start transition-colors disabled:opacity-50",
        selected ? "border-accent/60 bg-accent/10" : "border-line bg-surface hover:border-line-strong",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold">{path.title}</h3>
        <span className={cn("grid size-6 shrink-0 place-items-center rounded-md border", selected ? "border-accent bg-accent text-bg" : "border-line")}>
          {selected && <Icon name="check" className="size-4" />}
        </span>
      </div>
      <p className="mt-1.5 flex-1 text-sm text-muted">{path.summary}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge>{path.style}</Badge>
        <Badge icon="clock">{path.commitment}</Badge>
      </div>
      {note && <p className="mt-2 text-xs text-ok">{note}</p>}
    </button>
  );
}

function Comparison({ paths, area, canAdd, onAdd }: { paths: PrepPath[]; area: SimArea; canAdd: boolean; onAdd: (p: PrepPath) => void }) {
  const skills = SKILLS.filter((s) => paths.some((p) => p.develops[s.id]));
  return (
    <Card className="overflow-hidden p-0 sm:p-0">
      <div className="border-b border-line p-5">
        <h2 className="text-lg font-semibold">השוואת דרכי הכנה</h2>
        <p className="mt-1 text-xs text-faint">הערכה כללית של PIVOT לגבי מה שכל דרך נוטה לפתח. אלו אפשרויות הכנה — לא נתיבי גיוס, ואף אחת מהן אינה מבטיחה שיבוץ.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-2/40">
              <th scope="col" className="w-40 p-3 text-start font-medium text-faint">מאפיין</th>
              {paths.map((p) => <th key={p.id} scope="col" className="p-3 text-start font-semibold">{p.title}</th>)}
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-line/60">
              <th scope="row" className="p-3 text-start font-normal text-faint">סגנון</th>
              {paths.map((p) => <td key={p.id} className="p-3">{p.style}</td>)}
            </tr>
            <tr className="border-b border-line/60">
              <th scope="row" className="p-3 text-start font-normal text-faint">השקעת זמן</th>
              {paths.map((p) => <td key={p.id} className="p-3">{p.commitment}</td>)}
            </tr>
            {skills.map((s) => (
              <tr key={s.id} className="border-b border-line/60">
                <th scope="row" className="p-3 text-start font-normal text-faint">{s.label}</th>
                {paths.map((p) => <td key={p.id} className="p-3">{p.develops[s.id as SkillId] ? <Dots n={p.develops[s.id as SkillId] as number} /> : <span className="text-faint">—</span>}</td>)}
              </tr>
            ))}
            <tr className="border-b border-line/60 align-top">
              <th scope="row" className="p-3 text-start font-normal text-faint">יתרונות</th>
              {paths.map((p) => <td key={p.id} className="p-3"><ul className="space-y-1">{p.pros.map((x) => <li key={x} className="flex gap-1.5"><Icon name="check" className="mt-0.5 size-3.5 shrink-0 text-ok" />{x}</li>)}</ul></td>)}
            </tr>
            <tr className="border-b border-line/60 align-top">
              <th scope="row" className="p-3 text-start font-normal text-faint">שיקולים</th>
              {paths.map((p) => <td key={p.id} className="p-3"><ul className="space-y-1">{p.considerations.map((x) => <li key={x} className="flex gap-1.5"><Icon name="info" className="mt-0.5 size-3.5 shrink-0 text-warn" />{x}</li>)}</ul></td>)}
            </tr>
            <tr className="align-top">
              <th scope="row" className="p-3 text-start font-normal text-faint">צעדים ראשונים</th>
              {paths.map((p) => (
                <td key={p.id} className="p-3">
                  <ol className="list-decimal space-y-1 ps-4">{p.steps.map((st) => <li key={st.title}>{st.title} <span className="text-xs text-faint">({st.duration})</span></li>)}</ol>
                  {canAdd && <Button size="sm" variant="secondary" icon="plus" className="mt-3" onClick={() => onAdd(p)}>הוספה למסלול שלי</Button>}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="border-t border-line p-5">
        <h3 className="text-sm font-semibold">תפקידים שעשויים להיות רלוונטיים לתחום</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {area.relatedRoles.map((id) => {
            const r = getRole(id);
            return r ? <Link key={id} href={`/roles/${id}`} className="rounded-full border border-line px-3 py-1 text-sm text-muted hover:border-accent/50 hover:text-ink">{r.title}</Link> : null;
          })}
        </div>
      </div>
    </Card>
  );
}

export default function SimulatorPage() {
  const s = usePivotState();
  const [areaId, setAreaId] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  if (!s) return <PageSkeleton />;
  const profile = s.user?.profile_data;
  const area = AREAS.find((a) => a.id === areaId) ?? null;
  const targetRoadmap = s.targetRoleId ? s.roadmaps[s.targetRoleId] : undefined;

  const chooseArea = (id: string) => {
    setAreaId(id);
    setPicked(AREAS.find((a) => a.id === id)!.paths.slice(0, 2));
    requestAnimationFrame(() => document.getElementById("paths-h")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const addSteps = (p: PrepPath) => {
    if (!s.targetRoleId || !targetRoadmap) return;
    const existing = new Set(targetRoadmap.tasks.map((t) => t.title));
    const fresh = p.steps.filter((st) => !existing.has(st.title));
    fresh.forEach((st) =>
      actions.addTask(s.targetRoleId!, { title: st.title, description: `מתוך דרך ההכנה ״${p.title}״ בסימולטור.`, category: st.category, priority: "medium", estimated_duration: st.duration, due_date: null }),
    );
    setToast(fresh.length ? `נוספו ${fresh.length} משימות למסלול שלך` : "הצעדים כבר נמצאים במסלול שלך");
    window.setTimeout(() => setToast(null), 3500);
  };

  const suggested = profile ? new Set(AREAS.filter((a) => a.interests.some((i) => profile.interests.includes(i))).map((a) => a.id)) : new Set<string>();

  return (
    <>
      <PageHeader
        title="סימולטור מסלולים"
        subtitle="בחרו תחום שמעניין אתכם, וגלו דרכי הכנה חלופיות כבר בתיכון — מה כל דרך מפתחת, כמה זמן היא דורשת ולאילו תפקידים היא עשויה להתקשר."
      />

      {/* Level 1: areas */}
      <section aria-labelledby="areas-h">
        <h2 id="areas-h" className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted">
          <span className="grid size-6 place-items-center rounded-full bg-accent text-xs text-bg">1</span> איזה תחום מעניין אותך?
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {AREAS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => chooseArea(a.id)}
              aria-pressed={areaId === a.id}
              className={cn(
                "rounded-[var(--radius-card)] border p-4 text-start transition-colors",
                areaId === a.id ? "border-accent/60 bg-accent/10" : "border-line bg-surface hover:border-line-strong",
              )}
            >
              <div className="flex items-center justify-between">
                <Icon name={a.icon} className="size-6 text-accent" />
                {suggested.has(a.id) && <Badge tone="accent">מתאים לתחומי העניין שלך</Badge>}
              </div>
              <h3 className="mt-3 font-semibold">{a.title}</h3>
              <p className="mt-1 text-xs text-muted sm:text-sm">{a.description}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Level 2: paths */}
      {area && (
        <section aria-labelledby="paths-h" className="mt-10 animate-fade-up">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 id="paths-h" className="scroll-mt-24 flex items-center gap-2 text-sm font-semibold text-muted">
              <span className="grid size-6 place-items-center rounded-full bg-accent text-xs text-bg">2</span>
              דרכי הכנה ל{area.title} — בחרו עד {MAX_COMPARE} להשוואה
            </h2>
            <span className="text-xs text-faint">{picked.length} נבחרו</span>
          </div>
          {/* Tree connector */}
          <div className="relative border-s-2 border-line ps-4 sm:ps-6">
            <div className="grid gap-3 sm:grid-cols-2">
              {area.paths.map((pid) => {
                const p = PATHS[pid];
                return (
                  <div key={pid} className="relative">
                    <span aria-hidden="true" className="absolute top-8 -start-4 h-0.5 w-4 bg-line sm:-start-6 sm:w-6" />
                    <PathCard
                      path={p}
                      selected={picked.includes(pid)}
                      disabled={picked.length >= MAX_COMPARE}
                      note={closeness(p, profile)}
                      onToggle={() => setPicked((cur) => (cur.includes(pid) ? cur.filter((x) => x !== pid) : [...cur, pid]))}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Level 3: compare */}
      {area && picked.length > 0 && (
        <section className="mt-10 animate-fade-up">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted">
            <span className="grid size-6 place-items-center rounded-full bg-accent text-xs text-bg">3</span> השוואה ותוצאות
          </h2>
          {!targetRoadmap && (
            <p className="mb-3 text-sm text-muted">
              כדי להוסיף צעדים למסלול אישי, <Link href={s.user ? "/recommendations" : "/onboarding"} className="text-accent hover:underline">{s.user ? "בחרו תפקיד יעד" : "השלימו את השאלון"}</Link>.
            </p>
          )}
          <Comparison paths={picked.map((id) => PATHS[id])} area={area} canAdd={!!targetRoadmap} onAdd={addSteps} />
        </section>
      )}

      {!area && (
        <Card className="mt-8 text-center text-muted">
          <Icon name="branch" className="mx-auto size-8 text-faint" />
          <p className="mt-2">בחרו תחום כדי לפתוח את עץ האפשרויות.</p>
        </Card>
      )}

      {toast && (
        <div role="status" className="fixed inset-x-4 bottom-24 z-40 mx-auto w-fit animate-fade-up rounded-xl border border-ok/30 bg-surface px-4 py-3 text-sm shadow-xl md:bottom-8">
          <Icon name="check" className="me-1.5 inline size-4 text-ok" /> {toast} · <Link href="/roadmap" className="text-accent hover:underline">למסלול</Link>
        </div>
      )}
    </>
  );
}
