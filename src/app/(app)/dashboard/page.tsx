"use client";
import Link from "next/link";
import { SaveProgressPrompt } from "@/components/account";
import { Icon, type IconName } from "@/components/icons";
import { RequireProfile } from "@/components/require-profile";
import { CategoryIcon, ScorePill } from "@/components/roles";
import { Badge, Card, LinkButton, ProgressRing } from "@/components/ui";
import { getRole } from "@/lib/data/roles";
import { LABELS } from "@/lib/data/taxonomy";
import { MAX_LEVEL, isLevelDone, questStats } from "@/lib/quest/quest";
import { actions } from "@/lib/storage/store";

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
        const quest = target ? s.quests?.[target.id] : undefined;
        const qs = questStats(quest);
        const lastLevel = quest?.levels[quest.levels.length - 1];
        const partial = lastLevel && !isLevelDone(lastLevel) ? lastLevel.missions.filter((m) => m.status === "done").length / lastLevel.missions.length : 0;
        const progress = Math.round(((qs.completedLevels + partial) / MAX_LEVEL) * 100);
        const nextMission = quest?.levels.flatMap((l) => l.missions.map((m) => ({ m, level: l.level }))).find((x) => x.m.status === "todo");

        return (
          <div className="space-y-6">
            <SaveProgressPrompt />
            <div>
              <p className="text-sm text-muted">{greeting()}{s.user.display_name ? `, ${s.user.display_name}` : ""} 👋</p>
              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">לוח הבקרה שלך</h1>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              {/* Target + progress */}
              <Card className="lg:col-span-2">
                {target ? (
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                    <ProgressRing value={progress} size={96} label={`התקדמות במסע: ${progress}%`} />
                    <div className="min-w-0 flex-1">
                      <Badge tone="accent" icon="target">תפקיד היעד</Badge>
                      <h2 className="mt-2 text-xl font-semibold">{target.title}</h2>
                      <p className="mt-1 text-sm text-muted">
                        רמה {qs.allDone ? MAX_LEVEL : qs.currentLevel} מתוך {MAX_LEVEL} · {qs.xp} נקודות
                        {qs.missionsTotal > 0 ? ` · ${qs.missionsDone} מתוך ${qs.missionsTotal} משימות הושלמו` : ""}
                      </p>
                    </div>
                    <LinkButton href="/quest" icon="route">{quest ? "להמשך המסע" : "להתחלת המסע"}</LinkButton>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="grid size-14 place-items-center rounded-2xl bg-accent/10 text-accent"><Icon name="target" className="size-7" /></div>
                    <div className="flex-1">
                      <h2 className="text-lg font-semibold">עוד לא נבחר תפקיד יעד</h2>
                      <p className="mt-1 text-sm text-muted">בחר/י תפקיד מההמלצות כדי לצאת למסע הכנה אישי עם משימות ברמות.</p>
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

              {/* Next mission */}
              <Card>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-semibold">המשימה הבאה</h2>
                  {quest && <Link href="/quest" className="text-sm text-accent hover:underline">למפת המסע</Link>}
                </div>
                {!target ? (
                  <p className="text-sm text-muted">המשימות יופיעו כאן אחרי בחירת תפקיד יעד.</p>
                ) : !quest ? (
                  <p className="text-sm text-muted">המסע שלך מתחיל ברמה 1. פותחים אותה במפת המסע.</p>
                ) : nextMission ? (
                  <Link href="/quest" className="block rounded-xl border border-line bg-surface-2/40 p-3 hover:border-accent/50">
                    <div className="text-sm font-medium leading-snug">{nextMission.m.title}</div>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      <Badge tone="accent">רמה {nextMission.level}</Badge>
                      <Badge>{nextMission.m.kind === "quiz" ? "חידון" : "משימה כתובה"} · {nextMission.m.minutes} דק׳</Badge>
                    </div>
                  </Link>
                ) : qs.allDone ? (
                  <p className="text-sm text-ok">סיימת את כל הרמות. כל הכבוד! 🎉</p>
                ) : (
                  <p className="text-sm text-muted">סיימת את הרמה הנוכחית. פותחים את הרמה הבאה במפת המסע.</p>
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
