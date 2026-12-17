"use client";
import { useState } from "react";
import { SKILLS } from "@/lib/data/taxonomy";
import type { Priority, RoadmapTask, TaskCategory } from "@/lib/types";
import { Button, Field, inputClass } from "./ui";

export type TaskFormValues = Pick<RoadmapTask, "title" | "description" | "category" | "priority" | "estimated_duration" | "due_date">;

const CATEGORY_OPTIONS: { id: TaskCategory; label: string }[] = [
  ...SKILLS.map((s) => ({ id: s.id as TaskCategory, label: s.label })),
  { id: "role_research", label: "בירור על התפקיד" },
  { id: "academics", label: "לימודים" },
  { id: "fitness", label: "כושר" },
  { id: "personal", label: "אישי" },
];

export function TaskForm({ initial, onSubmit, onCancel }: { initial?: RoadmapTask; onSubmit: (v: TaskFormValues) => void; onCancel: () => void }) {
  const [v, setV] = useState<TaskFormValues>({
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    category: initial?.category ?? "personal",
    priority: initial?.priority ?? "medium",
    estimated_duration: initial?.estimated_duration ?? "",
    due_date: initial?.due_date ?? null,
  });
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const title = v.title.trim();
        if (title.length < 2) return setError("יש להזין כותרת (לפחות 2 תווים)");
        onSubmit({ ...v, title: title.slice(0, 120), description: v.description.trim().slice(0, 600), estimated_duration: v.estimated_duration.trim().slice(0, 60) });
      }}
    >
      <Field label="כותרת" htmlFor="t-title" error={error}>
        <input id="t-title" autoFocus className={inputClass} maxLength={120} value={v.title} onChange={(e) => { setV({ ...v, title: e.target.value }); setError(null); }} />
      </Field>
      <Field label="תיאור (רשות)" htmlFor="t-desc">
        <textarea id="t-desc" rows={3} className={inputClass} maxLength={600} value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="קטגוריה" htmlFor="t-cat">
          <select id="t-cat" className={inputClass} value={v.category} onChange={(e) => setV({ ...v, category: e.target.value as TaskCategory })}>
            {CATEGORY_OPTIONS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </Field>
        <Field label="עדיפות" htmlFor="t-pri">
          <select id="t-pri" className={inputClass} value={v.priority} onChange={(e) => setV({ ...v, priority: e.target.value as Priority })}>
            <option value="high">גבוהה</option>
            <option value="medium">בינונית</option>
            <option value="low">נמוכה</option>
          </select>
        </Field>
        <Field label="משך משוער (רשות)" htmlFor="t-dur">
          <input id="t-dur" className={inputClass} placeholder="למשל: שבועיים" maxLength={60} value={v.estimated_duration} onChange={(e) => setV({ ...v, estimated_duration: e.target.value })} />
        </Field>
        <Field label="תאריך יעד (רשות)" htmlFor="t-due">
          <input id="t-due" type="date" className={inputClass} value={v.due_date ?? ""} onChange={(e) => setV({ ...v, due_date: e.target.value || null })} />
        </Field>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>ביטול</Button>
        <Button type="submit">{initial ? "שמירה" : "הוספה"}</Button>
      </div>
    </form>
  );
}
