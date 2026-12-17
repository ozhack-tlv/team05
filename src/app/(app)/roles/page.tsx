"use client";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { RoleCard } from "@/components/roles";
import { Card, EmptyState, PageHeader, PageSkeleton, inputClass } from "@/components/ui";
import { ROLES } from "@/lib/data/roles";
import { CATEGORIES, INTERESTS, LABELS } from "@/lib/data/taxonomy";
import { matchRole } from "@/lib/matching/engine";
import { usePivotState } from "@/lib/storage/store";
import type { InterestId, RoleCategoryId } from "@/lib/types";
import { cn } from "@/lib/utils";

type Sort = "match" | "alpha";

export default function RolesPage() {
  const s = usePivotState();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<RoleCategoryId | "all">("all");
  const [interest, setInterest] = useState<InterestId | "all">("all");
  const [sort, setSort] = useState<Sort>("match");

  const profile = s?.user?.profile_data;
  const scored = useMemo(
    () =>
      ROLES.map((role) => {
        const m = profile ? matchRole(profile, role) : null;
        return {
          role,
          rec: m ? { ...m, id: role.id, user_id: "", created_at: "" } : undefined,
        };
      }),
    [profile],
  );

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = scored.filter(({ role }) => {
      if (cat !== "all" && role.category !== cat) return false;
      if (interest !== "all" && !role.interests.includes(interest)) return false;
      if (!needle) return true;
      return [role.title, role.summary, role.description, LABELS.category[role.category], ...role.interests.map((i) => LABELS.interest[i]), ...role.responsibilities].some((t) => t.toLowerCase().includes(needle));
    });
    if (sort === "match" && profile) return [...list].sort((a, b) => (b.rec?.rawScore ?? 0) - (a.rec?.rawScore ?? 0));
    return [...list].sort((a, b) => a.role.title.localeCompare(b.role.title, "he"));
  }, [scored, q, cat, interest, sort, profile]);

  if (!s) return <PageSkeleton />;

  const filtersActive = q || cat !== "all" || interest !== "all";

  return (
    <>
      <PageHeader
        title="גילוי תפקידים"
        subtitle={`מאגר של ${ROLES.length} תפקידים לדוגמה. התיאורים כלליים ולא אומתו מול מקור רשמי — לכל תפקיד מצורף קישור לבדיקה.`}
      />

      <Card className="mb-6 space-y-4 p-4 sm:p-5">
        <div className="relative">
          <Icon name="search" className="pointer-events-none absolute start-3.5 top-1/2 size-5 -translate-y-1/2 text-faint" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="חיפוש תפקיד, תחום או מילת מפתח…"
            aria-label="חיפוש תפקידים"
            className={cn(inputClass, "ps-11")}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]" role="group" aria-label="סינון לפי קטגוריה">
          {[{ id: "all" as const, label: "הכול" }, ...CATEGORIES].map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={cat === c.id}
              onClick={() => setCat(c.id)}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                cat === c.id ? "border-accent/60 bg-accent/10 text-ink" : "border-line text-muted hover:text-ink",
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="flex items-center gap-2 text-sm text-muted">
            תחום עניין:
            <select value={interest} onChange={(e) => setInterest(e.target.value as InterestId | "all")} className={cn(inputClass, "w-auto py-2")}>
              <option value="all">כל התחומים</option>
              {INTERESTS.filter((i) => i.id !== "other").map((i) => (
                <option key={i.id} value={i.id}>{i.label}</option>
              ))}
            </select>
          </label>
          {profile && (
            <label className="flex items-center gap-2 text-sm text-muted">
              מיון:
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={cn(inputClass, "w-auto py-2")}>
                <option value="match">לפי התאמה אליי</option>
                <option value="alpha">לפי שם</option>
              </select>
            </label>
          )}
          <div className="text-sm text-faint sm:ms-auto" aria-live="polite">{results.length} תפקידים</div>
        </div>
      </Card>

      {results.length === 0 ? (
        <EmptyState
          icon="search"
          title="לא נמצאו תפקידים"
          text="נסו מילת חיפוש אחרת או נקו את הסינון."
          action={
            filtersActive ? (
              <button onClick={() => { setQ(""); setCat("all"); setInterest("all"); }} className="text-accent hover:underline">ניקוי הסינון</button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map(({ role, rec }) => (
            <RoleCard key={role.id} role={role} rec={rec} isTarget={s.targetRoleId === role.id} />
          ))}
        </div>
      )}
    </>
  );
}
