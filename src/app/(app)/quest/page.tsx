"use client";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { MissionPlayer, Stars } from "@/components/mission-player";
import { RequireProfile } from "@/components/require-profile";
import { AIUnavailableNote, useAIStatus } from "@/components/trust";
import { Badge, Button, Card, EmptyState, LinkButton, PageHeader, ProgressBar } from "@/components/ui";
import { getRole } from "@/lib/data/roles";
import { requestLevel } from "@/lib/quest/client";
import { LEVEL_ARC, MAX_LEVEL, XP_PER_MISSION, isLevelDone, nextLevelToGenerate, questStats } from "@/lib/quest/quest";
import { actions } from "@/lib/storage/store";
import type { Mission } from "@/lib/types";
import { cn } from "@/lib/utils";

const ERRORS = {
  unavailable: "ה-AI אינו זמין כרגע, ולכן אי אפשר ליצור רמה חדשה. נסו שוב מאוחר יותר.",
  rate_limited: "יותר מדי בקשות. נסו שוב בעוד דקה.",
  failed: "יצירת הרמה נכשלה. נסו שוב, לא יאבד שום התקדמות.",
} as const;

function MissionRow({ m, level, onOpen }: { m: Mission; level: number; onOpen: () => void }) {
  const done = m.status === "done";
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        "flex w-full items-center gap-3 rounded-2xl border p-3.5 text-start transition-colors",
        done ? "border-ok/30 bg-ok/5" : "border-line bg-surface hover:border-accent/50",
      )}
    >
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", done ? "bg-ok/15 text-ok" : "bg-accent/10 text-accent")}>
        <Icon name={done ? "check" : m.kind === "quiz" ? "puzzle" : "edit"} className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{m.title}</span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-muted">
          <span>{m.kind === "quiz" ? "חידון" : "משימה כתובה"}</span>
          <span>{m.minutes} דק׳</span>
          <span>+{XP_PER_MISSION(level)} XP</span>
        </span>
      </span>
      {done && m.result?.score !== undefined ? <Stars score={m.result.score} /> : <Icon name="route" className="size-4 text-faint" />}
    </button>
  );
}

export default function QuestPage() {
  const ai = useAIStatus();
  const [open, setOpen] = useState<{ level: number; id: string } | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <RequireProfile>
      {(s) => {
        const role = s.targetRoleId ? getRole(s.targetRoleId) : undefined;
        if (!role) {
          return (
            <EmptyState
              icon="target"
              title="קודם בוחרים תפקיד יעד"
              text="המסע נבנה סביב התפקיד שבחרת. אחרי שתבחר/י תפקיד, ה-AI ייצור לך את המשימות של רמה 1."
              action={<LinkButton href="/recommendations">לבחירת תפקיד</LinkButton>}
            />
          );
        }
        const quest = s.quests?.[role.id];
        const stats = questStats(quest);
        const toGenerate = nextLevelToGenerate(quest);

        const openMission = open ? quest?.levels.find((l) => l.level === open.level)?.missions.find((m) => m.id === open.id) : undefined;
        if (open && openMission) {
          return <MissionPlayer roleId={role.id} level={open.level} mission={openMission} aiAvailable={ai.available} onClose={() => setOpen(null)} />;
        }

        const generate = async (level: number) => {
          if (generating) return;
          setGenerating(true);
          setError(null);
          const res = await requestLevel(role.id, level, s.user.profile_data, quest);
          if (res.ok) actions.addQuestLevel(role.id, res.level);
          else setError(ERRORS[res.error]);
          setGenerating(false);
        };

        const last = quest?.levels[quest.levels.length - 1];
        const partial = last && !isLevelDone(last) ? last.missions.filter((m) => m.status === "done").length / last.missions.length : 0;
        const levelProgress = ((stats.completedLevels + partial) / MAX_LEVEL) * 100;

        return (
          <div className="space-y-6">
            <PageHeader
              title="המסע שלי"
              subtitle={`משימות שנוצרות במיוחד בשבילך לתפקיד ${role.title}. כל רמה קשה מהקודמת, ונפתחת כשמסיימים את הקודמת.`}
            />

            <Card className="flex flex-wrap items-center gap-x-8 gap-y-4">
              <div className="grid size-16 place-items-center rounded-2xl bg-accent text-bg">
                <div className="text-center leading-none">
                  <div className="text-[10px] opacity-80">רמה</div>
                  <div className="mt-0.5 text-2xl font-bold">{stats.allDone ? MAX_LEVEL : stats.currentLevel}</div>
                </div>
              </div>
              <div className="min-w-48 flex-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{stats.xp} XP</span>
                  <span className="text-muted">{stats.completedLevels} מתוך {MAX_LEVEL} רמות הושלמו</span>
                </div>
                <ProgressBar className="mt-2" value={levelProgress} label="התקדמות ברמות" />
              </div>
            </Card>

            {!ai.loading && !ai.available && !quest && (
              <Card className="space-y-3">
                <p className="text-sm text-muted">
                  המשימות במסע נוצרות רק על ידי AI, ולכן אי אפשר ליצור אותן כרגע. בינתיים אפשר להמשיך עם משימות ההכנה הכלליות במסלול האישי.
                </p>
                <LinkButton href="/roadmap" variant="secondary" icon="route">
                  למסלול האישי
                </LinkButton>
              </Card>
            )}

            <ol className="relative space-y-8">
              {LEVEL_ARC.map((arc) => {
                const lvl = quest?.levels.find((l) => l.level === arc.level);
                const finished = lvl ? isLevelDone(lvl) : false;
                const isNext = toGenerate === arc.level;
                const state = finished ? "done" : lvl ? "current" : isNext ? "ready" : "locked";
                return (
                  <li key={arc.level} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span
                        className={cn(
                          "grid size-12 shrink-0 place-items-center rounded-full border-2 text-lg font-bold",
                          state === "done" && "border-ok bg-ok text-bg",
                          (state === "current" || state === "ready") && "border-accent bg-accent text-bg shadow-[0_0_0_6px_rgb(63_90_36/0.15)]",
                          state === "locked" && "border-line-strong bg-surface-2 text-faint",
                        )}
                      >
                        {state === "done" ? <Icon name="check" className="size-6" /> : state === "locked" ? <Icon name="lock" className="size-5" /> : arc.level}
                      </span>
                      {arc.level < MAX_LEVEL && <span className={cn("mt-1 w-0.5 flex-1", finished ? "bg-ok/50" : "bg-line-strong")} aria-hidden />}
                    </div>
                    <div className="min-w-0 flex-1 pb-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-semibold">
                          רמה {arc.level} · {arc.title}
                        </h2>
                        {state === "done" && <Badge tone="ok">הושלמה</Badge>}
                      </div>
                      <p className="mt-0.5 text-sm text-muted">{arc.theme}</p>

                      {lvl && (
                        <div className="mt-3 space-y-2">
                          {lvl.missions.map((m) => (
                            <MissionRow key={m.id} m={m} level={lvl.level} onOpen={() => setOpen({ level: lvl.level, id: m.id })} />
                          ))}
                        </div>
                      )}

                      {state === "ready" && (
                        <div className="mt-3">
                          {ai.available ? (
                            <Button onClick={() => generate(arc.level)} disabled={generating} icon="sparkle">
                              {generating ? "ה-AI כותב את המשימות… (עד חצי דקה)" : arc.level === 1 ? "יוצרים את משימות רמה 1" : `פותחים את רמה ${arc.level}`}
                            </Button>
                          ) : (
                            !ai.loading && quest && <AIUnavailableNote what="יצירת רמה חדשה" />
                          )}
                        </div>
                      )}
                      {state === "locked" && <p className="mt-2 text-xs text-faint">נפתחת אחרי שמסיימים את רמה {arc.level - 1}.</p>}
                    </div>
                  </li>
                );
              })}
            </ol>

            {error && (
              <p className="flex items-start gap-1.5 text-sm text-danger" role="alert">
                <Icon name="alert" className="mt-0.5 size-4 shrink-0" /> {error}
              </p>
            )}
            {stats.allDone && (
              <Card>
                <h2 className="font-semibold">סיימת את כל חמש הרמות 🎉</h2>
                <p className="mt-1 text-sm text-muted">סיום הרמות משקף את ההתקדמות שלך בהכנה בתוך PIVOT בלבד. הוא אינו מדד להתאמה לתפקיד או לקבלה אליו. לפרטים רשמיים יש לפנות לגורמים המוסמכים.</p>
              </Card>
            )}
            <p className="text-xs text-faint">כל התוכן במסע נוצר אוטומטית על ידי AI על בסיס תיאור כללי של התפקיד (נתוני דוגמה, לא מאומתים) ועלול להכיל טעויות. הרמה שלך מציינת התקדמות בהכנה, לא סיכוי קבלה.</p>
          </div>
        );
      }}
    </RequireProfile>
  );
}
