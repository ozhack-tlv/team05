"use client";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { RequireProfile } from "@/components/require-profile";
import { TaskForm, type TaskFormValues } from "@/components/task-form";
import { Badge, Button, Card, EmptyState, LinkButton, Modal, PageHeader, ProgressBar, ProgressRing } from "@/components/ui";
import { getRole } from "@/lib/data/roles";
import { LABELS } from "@/lib/data/taxonomy";
import { actions } from "@/lib/storage/store";
import type { Priority, Roadmap, RoadmapTask, TaskCategory, TaskStatus } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

const CATEGORY_LABEL: Record<TaskCategory, string> = {
  ...(LABELS.skill as Record<string, string>),
  role_research: "בירור על התפקיד",
  academics: "לימודים",
  fitness: "כושר",
  personal: "אישי",
} as Record<TaskCategory, string>;

const PRIORITY_LABEL: Record<Priority, string> = { high: "גבוהה", medium: "בינונית", low: "נמוכה" };
const PRIORITY_TONE: Record<Priority, "danger" | "warn" | "neutral"> = { high: "danger", medium: "warn", low: "neutral" };
const STATUS_LABEL: Record<TaskStatus, string> = { todo: "לביצוע", in_progress: "בתהליך", done: "הושלם" };
const PRIORITIES: Priority[] = ["high", "medium", "low"];

type View = "priority" | "category";
type Filter = "open" | "all" | "done";

function GapAnalysis({ roadmap }: { roadmap: Roadmap }) {
  return (
    <Card>
      <h2 className="text-lg font-semibold">ניתוח פערי מיומנויות</h2>
      <p className="mt-1 text-xs text-faint">השוואה בין ההערכה העצמית שלך לרמת מיקוד מומלצת להכנה. זו הצעה להכנה — לא דרישת סף.</p>
      <ul className="mt-5 space-y-4">
        {roadmap.gaps.map((g) => (
          <li key={g.skill}>
            <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
              <span className="font-medium">{LABELS.skill[g.skill]}</span>
              <span className="text-xs">
                {g.current === null ? (
                  <span className="text-faint">לא דורג</span>
                ) : g.current >= g.suggested ? (
                  <span className="text-ok">חוזקה קיימת</span>
                ) : (
                  <span className="text-warn">כדאי לחזק</span>
                )}
              </span>
            </div>
            <div className="relative h-2.5 rounded-full bg-surface-2" aria-label={`${LABELS.skill[g.skill]}: נוכחי ${g.current ?? "לא דורג"} מתוך 5, מיקוד מומלץ ${g.suggested}`}>
              {g.current !== null && (
                <div className={cn("h-full rounded-full", g.current >= g.suggested ? "bg-ok/80" : "bg-accent/80")} style={{ width: `${(g.current / 5) * 100}%` }} />
              )}
              <div className="absolute top-1/2 h-4 w-0.5 -translate-y-1/2 rounded bg-ink/80" style={{ insetInlineStart: `${(g.suggested / 5) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-faint">
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-accent/80" />ההערכה שלך</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-0.5 bg-ink/80" />מיקוד מומלץ</span>
      </div>
    </Card>
  );
}

function TaskItem({ task, roleId, onEdit }: { task: RoadmapTask; roleId: string; onEdit: () => void }) {
  const done = task.status === "done";
  const overdue = task.due_date && !done && task.due_date < new Date().toISOString().slice(0, 10);
  return (
    <li className={cn("rounded-xl border bg-surface-2/40 p-4 transition-colors", done ? "border-line/60 opacity-70" : "border-line")}>
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={done}
          onChange={(e) => actions.setTaskStatus(roleId, task.id, e.target.checked ? "done" : "todo")}
          className="mt-1 size-5 shrink-0 cursor-pointer accent-[var(--color-accent)]"
          aria-label={`סימון "${task.title}" כ${done ? "לא הושלמה" : "הושלמה"}`}
        />
        <div className="min-w-0 flex-1">
          <h3 className={cn("font-medium leading-snug", done && "line-through decoration-faint")}>{task.title}</h3>
          {task.description && <p className="mt-1 text-sm leading-relaxed text-muted">{task.description}</p>}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <Badge tone={PRIORITY_TONE[task.priority]}>עדיפות {PRIORITY_LABEL[task.priority]}</Badge>
            <Badge>{CATEGORY_LABEL[task.category]}</Badge>
            {task.estimated_duration && <Badge icon="clock">{task.estimated_duration}</Badge>}
            {task.due_date && <Badge tone={overdue ? "danger" : "blue"} icon="calendar">יעד: {formatDate(task.due_date)}</Badge>}
            {task.custom && <Badge tone="accent">משימה אישית</Badge>}
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-end gap-1 border-t border-line/60 pt-3">
        <label className="me-auto flex items-center gap-2 text-xs text-faint">
          סטטוס:
          <select
            value={task.status}
            onChange={(e) => actions.setTaskStatus(roleId, task.id, e.target.value as TaskStatus)}
            className="rounded-lg border border-line bg-surface-2 px-2 py-1 text-xs text-ink"
          >
            {(Object.keys(STATUS_LABEL) as TaskStatus[]).map((st) => <option key={st} value={st}>{STATUS_LABEL[st]}</option>)}
          </select>
        </label>
        <Button variant="ghost" size="sm" icon="edit" onClick={onEdit}>עריכה</Button>
        <Button
          variant="ghost"
          size="sm"
          icon="trash"
          onClick={() => {
            if (window.confirm(`למחוק את המשימה "${task.title}"?`)) actions.deleteTask(roleId, task.id);
          }}
        >
          מחיקה
        </Button>
      </div>
    </li>
  );
}

export default function RoadmapPage() {
  const [view, setView] = useState<View>("priority");
  const [filter, setFilter] = useState<Filter>("open");
  const [editing, setEditing] = useState<RoadmapTask | "new" | null>(null);

  return (
    <RequireProfile>
      {(s) => {
        const role = s.targetRoleId ? getRole(s.targetRoleId) : undefined;
        const roadmap = s.targetRoleId ? s.roadmaps[s.targetRoleId] : undefined;
        if (!role || !roadmap) {
          return (
            <EmptyState
              icon="target"
              title="עוד לא נבחר תפקיד יעד"
              text="בחר/י תפקיד מתוך ההמלצות או מהמאגר, ונבנה עבורך מסלול הכנה אישי עם משימות מעשיות."
              action={<LinkButton href="/recommendations" icon="target">לבחירת תפקיד יעד</LinkButton>}
            />
          );
        }
        const tasks = roadmap.tasks.filter((t) => (filter === "all" ? true : filter === "done" ? t.status === "done" : t.status !== "done"));
        const doneCount = roadmap.tasks.filter((t) => t.status === "done").length;
        const inProg = roadmap.tasks.filter((t) => t.status === "in_progress").length;
        const groups: { key: string; label: string; items: RoadmapTask[] }[] =
          view === "priority"
            ? PRIORITIES.map((p) => ({ key: p, label: `עדיפות ${PRIORITY_LABEL[p]}`, items: tasks.filter((t) => t.priority === p) }))
            : [...new Set(tasks.map((t) => t.category))].map((c) => ({ key: c, label: CATEGORY_LABEL[c], items: tasks.filter((t) => t.category === c) }));
        const others = Object.values(s.roadmaps).filter((r) => r.role_id !== role.id);

        const save = (v: TaskFormValues) => {
          if (editing === "new") actions.addTask(role.id, v);
          else if (editing) actions.updateTask(role.id, editing.id, v);
          setEditing(null);
        };

        return (
          <>
            <PageHeader
              title="המסלול שלי"
              subtitle="תוכנית הכנה אישית שנבנתה לפי הפרופיל שלך והמידע הזמין על התפקיד. אפשר לערוך, להוסיף ולסמן משימות."
              actions={<Button icon="plus" onClick={() => setEditing("new")}>משימה חדשה</Button>}
            />

            <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
              <div className="space-y-6">
                <Card>
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                    <ProgressRing value={roadmap.progress} size={96} label={`התקדמות: ${roadmap.progress}%`} />
                    <div className="min-w-0 flex-1">
                      <Badge tone="accent" icon="target">תפקיד היעד</Badge>
                      <h2 className="mt-2 text-xl font-semibold">{role.title}</h2>
                      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-lg bg-surface-2/60 p-2"><div className="text-lg font-bold tabular-nums">{roadmap.tasks.length}</div><div className="text-xs text-faint">משימות</div></div>
                        <div className="rounded-lg bg-surface-2/60 p-2"><div className="text-lg font-bold tabular-nums text-blue">{inProg}</div><div className="text-xs text-faint">בתהליך</div></div>
                        <div className="rounded-lg bg-surface-2/60 p-2"><div className="text-lg font-bold tabular-nums text-ok">{doneCount}</div><div className="text-xs text-faint">הושלמו</div></div>
                      </div>
                    </div>
                  </div>
                  <ProgressBar value={roadmap.progress} className="mt-5" label="התקדמות במסלול" />
                </Card>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex rounded-xl border border-line bg-surface p-1" role="group" aria-label="סינון משימות">
                    {(["open", "all", "done"] as Filter[]).map((f) => (
                      <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)} className={cn("flex-1 rounded-lg px-3 py-1.5 text-sm", filter === f ? "bg-surface-2 text-ink" : "text-muted")}>
                        {f === "open" ? "פתוחות" : f === "all" ? "הכול" : "הושלמו"}
                      </button>
                    ))}
                  </div>
                  <label className="flex items-center gap-2 text-sm text-muted">
                    קיבוץ לפי:
                    <select value={view} onChange={(e) => setView(e.target.value as View)} className="rounded-lg border border-line bg-surface-2 px-2 py-1.5 text-sm text-ink">
                      <option value="priority">עדיפות</option>
                      <option value="category">קטגוריית מיומנות</option>
                    </select>
                  </label>
                </div>

                {tasks.length === 0 ? (
                  <Card className="text-center text-muted">
                    {filter === "open" ? "אין משימות פתוחות — כל הכבוד! 🎉" : filter === "done" ? "עוד לא הושלמו משימות. מתחילים מהקטנה ביותר!" : "אין משימות."}
                  </Card>
                ) : (
                  groups.filter((g) => g.items.length).map((g) => (
                    <section key={g.key}>
                      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted">
                        {g.label} <span className="rounded-full bg-surface-2 px-2 text-xs tabular-nums">{g.items.length}</span>
                      </h2>
                      <ul className="space-y-3">
                        {g.items.map((t) => <TaskItem key={t.id} task={t} roleId={role.id} onEdit={() => setEditing(t)} />)}
                      </ul>
                    </section>
                  ))
                )}
              </div>

              <aside className="space-y-6">
                <GapAnalysis roadmap={roadmap} />
                <Card>
                  <h2 className="font-semibold">ניהול המסלול</h2>
                  <div className="mt-3 flex flex-col gap-2">
                    <LinkButton href={`/roles/${role.id}`} variant="secondary" size="sm">לעמוד התפקיד</LinkButton>
                    <LinkButton href="/recommendations" variant="secondary" size="sm">החלפת תפקיד יעד</LinkButton>
                    <Button
                      variant="ghost"
                      size="sm"
                      icon="refresh"
                      onClick={() => {
                        if (window.confirm("ליצור מחדש את המשימות המוצעות לפי הפרופיל העדכני? המשימות האישיות שהוספת יישמרו, וסטטוס המשימות המוצעות יתאפס.")) actions.regenerateRoadmap(role.id);
                      }}
                    >
                      עדכון המסלול לפי הפרופיל
                    </Button>
                  </div>
                  {others.length > 0 && (
                    <div className="mt-5 border-t border-line pt-4">
                      <h3 className="mb-2 text-sm text-faint">מסלולים קודמים</h3>
                      <ul className="space-y-1.5">
                        {others.map((r) => (
                          <li key={r.id}>
                            <button onClick={() => actions.setTargetRole(r.role_id)} className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-sm hover:bg-surface-2">
                              <span>{getRole(r.role_id)?.title}</span>
                              <span className="text-xs text-faint tabular-nums" dir="ltr">{r.progress}%</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </Card>
                <p className="flex items-start gap-2 text-xs text-faint">
                  <Icon name="info" className="mt-0.5 size-3.5 shrink-0" />
                  השלמת משימות במסלול מסייעת בהכנה אישית, אך אינה מבטיחה עמידה בתנאי סף, זימון או קבלה לתפקיד.
                </p>
              </aside>
            </div>

            <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "משימה חדשה" : "עריכת משימה"}>
              {editing !== null && <TaskForm key={editing === "new" ? "new" : editing.id} initial={editing === "new" ? undefined : editing} onSubmit={save} onCancel={() => setEditing(null)} />}
            </Modal>
          </>
        );
      }}
    </RequireProfile>
  );
}
