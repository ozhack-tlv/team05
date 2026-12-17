"use client";
import Link from "next/link";
import { useState } from "react";
import { getRole } from "@/lib/data/roles";
import { LABELS } from "@/lib/data/taxonomy";
import { BAND_LABELS } from "@/lib/matching/engine";
import type { MilitaryRole, Recommendation, RoleCategoryId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./icons";
import { useRouter } from "next/navigation";
import { actions } from "@/lib/storage/store";
import { Badge, Button, Card, LinkButton } from "./ui";
import { VerificationBadge } from "./trust";

export const CATEGORY_ICON: Record<RoleCategoryId, IconName> = {
  tech: "code",
  cyber: "shield",
  intelligence: "search",
  engineering: "cpu",
  airforce: "plane",
  combat: "mountain",
  medical: "heart",
  training: "users",
  command: "flag",
  logistics: "grid",
};

export function CategoryIcon({ category, className }: { category: RoleCategoryId; className?: string }) {
  return (
    <div className={cn("grid size-11 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent", className)}>
      <Icon name={CATEGORY_ICON[category]} />
    </div>
  );
}

export function ScorePill({ score, band }: { score: number; band: Recommendation["band"] }) {
  const tone = band === "high" ? "text-accent border-accent/40 bg-accent/10" : band === "medium" ? "text-blue border-blue/40 bg-blue/10" : "text-muted border-line bg-surface-2";
  return (
    <div className={cn("flex shrink-0 flex-col items-center rounded-xl border px-3 py-1.5", tone)} title="ציון התאמה לפרופיל — אינו הסתברות לקבלה">
      <span className="text-lg font-bold leading-none tabular-nums">{score}</span>
      <span className="mt-1 text-[10px] leading-none">{BAND_LABELS[band]}</span>
    </div>
  );
}

export function RoleCard({ role, rec, isTarget }: { role: MilitaryRole; rec?: Recommendation; isTarget?: boolean }) {
  return (
    <Link
      href={`/roles/${role.id}`}
      className="group flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-surface/80 p-5 transition-colors hover:border-line-strong hover:bg-surface"
    >
      <div className="flex items-start gap-3">
        <CategoryIcon category={role.category} />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold leading-snug group-hover:text-accent">{role.title}</h3>
          <p className="mt-0.5 text-xs text-faint">{LABELS.category[role.category]}</p>
        </div>
        {rec && <ScorePill score={rec.match_score} band={rec.band} />}
      </div>
      <p className="mt-3 line-clamp-2 flex-1 text-sm leading-relaxed text-muted">{role.summary}</p>
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {isTarget && <Badge tone="accent" icon="target">תפקיד היעד שלך</Badge>}
        <VerificationBadge role={role} />
      </div>
    </Link>
  );
}

export function FactorBreakdown({ rec }: { rec: Recommendation }) {
  return (
    <ul className="space-y-2.5">
      {rec.factors.map((f) => (
        <li key={f.key}>
          <div className="mb-1 flex items-center justify-between gap-3 text-sm">
            <span className="font-medium">{f.label}</span>
            <span className="text-xs text-faint">{f.score === null ? "אין נתונים — לא נכלל בחישוב" : `השפעה: ${f.weight >= 0.2 ? "גבוהה" : f.weight >= 0.1 ? "בינונית" : "נמוכה"}`}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
            {f.score !== null && <div className="h-full rounded-full bg-accent/80" style={{ width: `${Math.round(f.score * 100)}%` }} />}
          </div>
          <p className="mt-1 text-xs text-muted">{f.detail}</p>
        </li>
      ))}
    </ul>
  );
}

export function RecommendationCard({ rec, rank, isTarget }: { rec: Recommendation; rank: number; isTarget: boolean }) {
  const role = getRole(rec.role_id);
  const [open, setOpen] = useState(rank === 1);
  if (!role) return null;
  return (
    <Card as="article" className="animate-fade-up">
      <div className="flex items-start gap-3 sm:gap-4">
        <CategoryIcon category={role.category} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-faint">
            <span>המלצה #{rank}</span>·<span>{LABELS.category[role.category]}</span>
          </div>
          <h2 className="mt-0.5 text-lg font-semibold sm:text-xl">{role.title}</h2>
          <p className="mt-1 text-sm text-muted">{role.summary}</p>
        </div>
        <ScorePill score={rec.match_score} band={rec.band} />
      </div>

      <p className="mt-4 rounded-xl bg-surface-2/60 p-3.5 text-sm leading-relaxed">
        <Icon name="info" className="me-1.5 inline size-4 text-accent" />
        {rec.explanation}
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-semibold text-ok">חוזקות רלוונטיות</h3>
          {rec.strengths.length ? (
            <div className="flex flex-wrap gap-1.5">{rec.strengths.map((s) => <Badge key={s} tone="ok">{s}</Badge>)}</div>
          ) : (
            <p className="text-xs text-faint">לא דורגו חוזקות גבוהות במיומנויות המרכזיות לתפקיד.</p>
          )}
        </div>
        <div>
          <h3 className="mb-2 text-sm font-semibold text-warn">כדאי לפתח</h3>
          {rec.toDevelop.length ? (
            <div className="flex flex-wrap gap-1.5">{rec.toDevelop.map((s) => <Badge key={s} tone="warn">{s}</Badge>)}</div>
          ) : (
            <p className="text-xs text-faint">אין פערים בולטים לפי הדירוג שלך.</p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="mt-4 flex items-center gap-1.5 text-sm text-accent hover:underline"
      >
        {open ? "הסתרת" : "הצגת"} פירוט הגורמים שהשפיעו
      </button>
      {open && (
        <div className="mt-3 rounded-xl border border-line p-4">
          <FactorBreakdown rec={rec} />
          {rec.dataCompleteness < 0.8 && (
            <p className="mt-3 text-xs text-warn">
              חלק מהנתונים חסרים בפרופיל, ולכן ההערכה פחות מבוססת. השלמת הפרופיל תשפר את הדיוק.
            </p>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4 text-xs text-faint sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <VerificationBadge role={role} />
          <span>תנאי סף: המידע טרם אומת</span>
          <span>· מקור לבדיקה: <a className="text-accent hover:underline" href={role.sources[0]?.url} target="_blank" rel="noreferrer">{role.sources[0]?.name}</a></span>
          <span>· תאריך אימות: לא אומת</span>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <LinkButton href={`/roles/${role.id}`} variant="secondary" size="sm">
          לעמוד התפקיד
        </LinkButton>
        {isTarget ? (
          <LinkButton href="/roadmap" size="sm" icon="route">למסלול שלי</LinkButton>
        ) : (
          <SetTargetButton roleId={role.id} />
        )}
      </div>
    </Card>
  );
}

export function SetTargetButton({ roleId, size = "sm", label = "בחירה כתפקיד יעד" }: { roleId: string; size?: "sm" | "md" | "lg"; label?: string }) {
  const router = useRouter();
  return (
    <Button
      size={size}
      icon="target"
      onClick={() => {
        actions.setTargetRole(roleId);
        router.push("/roadmap");
      }}
    >
      {label}
    </Button>
  );
}
