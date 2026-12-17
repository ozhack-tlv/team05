"use client";
import Link from "next/link";
import { SaveProgressPrompt } from "@/components/account";
import { Icon, type IconName } from "@/components/icons";
import { RequireProfile } from "@/components/require-profile";
import { CategoryIcon, ScorePill } from "@/components/roles";
import { Badge, Card, LinkButton, ProgressRing } from "@/components/ui";
import { getRole } from "@/lib/data/roles";
import { LABELS } from "@/lib/data/taxonomy";
import { questStats } from "@/lib/quest/quest";
import { actions } from "@/lib/storage/store";
import type { Priority } from "@/lib/types";

const PRIORITY_LABEL: Record<Priority, string> = { high: "עדיפות גבוהה", medium: "עדיפות בינונית", low: "עדיפות נמוכה" };
const PRIORITY_TONE: Record<Priority, "danger" | "warn" | "neutral"> = { high: "danger", medium: "warn", low: "neutral" };

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? "לילה טוב" : h < 12 ? "בוקר טוב" : h < 18 ? "צהריים טובים" : "ערב טוב";
}

export default function DashboardPage() {
  return (
    <RequireProfile>
      {(s) => {
        const p = s.user.profile_data;
        const target = s.targetRoleId ? getRole(s.targetRoleId) : undefined;
        const roadmap = s.targetRoleId ? s.roadmaps[s.targetRoleId] : undefined;
        const upcoming = (roadmap?.tasks ?? [])
          .filter((t) => t.status !== "done")
          .sort((a, b) => (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999") || ["high", "medium", "low"].indexOf(a.priority) - ["high", "medium", "low"].indexOf(b.priority))
          .slice(0, 4);
        const quest = target ? s.quests?.[target.id] : undefined;
        const qs = questStats(quest);
        const done = roadmap?.tasks.filter((t) => t.status === "done").length ?? 0;

        return (
          <div className="space-y-6">
            <SaveProgressPrompt />
            <div>
              <p className="text-sm text-muted">{greeting()}{s.user.display_name ? `, ${s.user.display_name}` : ""} 👋</p>
              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">לוח הבקרה שלך</h1>
            </div>

            {target && (
              <Card className="flex flex-wrap items-center gap-4">
                <div className="grid size-14 place-items-center rounded-2xl bg-accent text-bg">
                  <div className="text-center leading-none"><div className="text-[10px] opacity-80">רמה</div><div className="text-xl font-bold">{qs.allDone ? 5 : qs.currentLevel}</div></div>
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold">המסע שלי · {qs.xp} XP</h2>
                  <p className="text-sm text-muted">{quest ? `${qs.missionsDone} מתוך ${qs.missionsTotal} משימות שנוצרו הושלמו` : "ה-AI ייצור לך את משימות רמה 1 לפי התפקיד שבחרת"}</p>
                </div>
                <LinkButton href="/quest" icon="sparkle">{quest ? "להמשיך במסע" : "להתחיל את המסע"}</LinkButton>
              </Card>
            )}

            <div className="grid gap-4 lg:grid-cols-3">
              {/* Target + progress */}
              <Card className="lg:col-span-2">
                {target && roadmap ? (
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                    <ProgressRing value={roadmap.progress} size={96} label={`התקדמות במסלול: ${roadmap.progress}%`} />
                    <div className="min-w-0 flex-1">
                      <Badge tone="accent" icon="target">תפקיד היעד</Badge>
                      <h2 className="mt-2 text-xl font-semibold">{target.title}</h2>
                      <p className="mt-1 text-sm text-muted">
                        {done} מתוך {roadmap.tasks.length} משימות הושלמו
                      </p>
                    </div>
                    <LinkButton href="/roadmap" icon="route">למסלול שלי</LinkButton>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="grid size-14 place-items-center rounded-2xl bg-accent/10 text-accent"><Icon name="target" className="size-7" /></div>
                    <div className="flex-1">
                      <h2 className="text-lg font-semibold">עוד לא נבחר תפקיד יעד</h2>
                      <p className="mt-1 text-sm text-muted">בחר/י תפקיד מההמלצות כדי לקבל מסלול הכנה אישי עם משימות.</p>
                    </div>
                    <LinkButton href="/recommendations">לבחירת תפקיד</LinkButton>
                  </div>
                )}
              </Card>

              {/* Profile summary */}
              <Card>
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold">הפרופיל שלי</h2>
                  <Link href="/profile" className="text-sm text-accent hover:underline">עריכה</Link>
                </div>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between gap-2"><dt className="text-faint">כיתה</dt><dd>{p.grade ? LABELS.grade[p.grade] : "—"}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-faint">מתמטיקה</dt><dd>{p.mathLevel ? LABELS.math[p.mathLevel] : "—"}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-faint">אנגלית</dt><dd>{p.englishLevel ? LABELS.english[p.englishLevel] : "—"}</dd></div>
                </dl>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.interests.slice(0, 5).map((i) => (
                    <Badge key={i}>{i === "other" ? p.otherInterest || "אחר" : LABELS.interest[i]}</Badge>
                  ))}
                </div>
              </Card>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              {/* Recommendations */}
              <Card className="lg:col-span-2">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-semibold">תפקידים מומלצים</h2>
                  <Link href="/recommendations" className="text-sm text-accent hover:underline">לכל ההסברים</Link>
                </div>
                <ul className="divide-y divide-line/70">
                  {s.recommendations.map((rec) => {
                    const r = getRole(rec.role_id);
                    if (!r) return null;
                    return (
                      <li key={rec.id}>
                        <Link href={`/roles/${r.id}`} className="flex items-center gap-3 py-3 hover:text-accent">
                          <CategoryIcon category={r.category} className="size-10" />
                          <div className="min-w-0 flex-1">
                            <div className="truncate font-medium">{r.title}</div>
                            <div className="text-xs text-faint">{LABELS.category[r.category]}{s.targetRoleId === r.id ? " · תפקיד היעד" : ""}</div>
                          </div>
                          <ScorePill score={rec.match_score} band={rec.band} />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </Card>

              {/* Upcoming tasks */}
              <Card>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-semibold">משימות קרובות</h2>
                  {roadmap && <Link href="/roadmap" className="text-sm text-accent hover:underline">לכל המשימות</Link>}
                </div>
                {!roadmap ? (
                  <p className="text-sm text-muted">המשימות יופיעו כאן אחרי בחירת תפקיד יעד.</p>
                ) : upcoming.length === 0 ? (
                  <p className="text-sm text-ok">כל המשימות הושלמו — כל הכבוד! 🎉</p>
                ) : (
                  <ul className="space-y-2">
                    {upcoming.map((t) => (
                      <li key={t.id} className="flex items-start gap-3 rounded-xl border border-line bg-surface-2/40 p-3">
                        <input
                          type="checkbox"
                          aria-label={`סימון "${t.title}" כהושלמה`}
                          className="mt-1 size-4 shrink-0 accent-[var(--color-accent)]"
                          checked={false}
                          onChange={() => actions.setTaskStatus(roadmap.role_id, t.id, "done")}
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-medium leading-snug">{t.title}</div>
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            <Badge tone={PRIORITY_TONE[t.priority]}>{PRIORITY_LABEL[t.priority]}</Badge>
                            {t.status === "in_progress" && <Badge tone="blue">בתהליך</Badge>}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>

            {/* Shortcuts */}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {(
                [
                  { href: "/roles", icon: "grid", label: "גילוי תפקידים" },
                  { href: "/simulator", icon: "branch", label: "סימולטור מסלולים" },
                  { href: "/onboarding", icon: "edit", label: "עדכון השאלון", onClick: () => actions.resetQuestionnaire() },
                  { href: "/profile", icon: "user", label: "פרופיל והגדרות" },
                ] as { href: string; icon: IconName; label: string; onClick?: () => void }[]
              ).map((x) => (
                <Link key={x.href} href={x.href} onClick={x.onClick} className="flex items-center gap-3 rounded-[var(--radius-card)] border border-line bg-surface/70 p-4 text-sm font-medium transition-colors hover:border-line-strong">
                  <Icon name={x.icon} className="size-5 text-accent" />
                  {x.label}
                </Link>
              ))}
            </div>
          </div>
        );
      }}
    </RequireProfile>
  );
}
