"use client";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { MissionPlayer } from "@/components/mission-player";
import { RequireProfile } from "@/components/require-profile";
import { RouteMap, type MapNode, type NodeState } from "@/components/route-map";
import { useAIStatus } from "@/components/trust";
import { Button, Card, EmptyState, LinkButton, ProgressBar } from "@/components/ui";
import { getRole } from "@/lib/data/roles";
import { requestLevel } from "@/lib/quest/client";
import { buildCuratedLevel } from "@/lib/quest/curated";
import { LEVEL_ARC, MAX_LEVEL, XP_PER_MISSION, isLevelDone, nextLevelToGenerate, questStats, stars } from "@/lib/quest/quest";
import { actions } from "@/lib/storage/store";
import type { QuestLevel } from "@/lib/types";
import { cn } from "@/lib/utils";

const POS = [
  { x: 17, y: 82 },
  { x: 40, y: 74 },
  { x: 66, y: 65 },
  { x: 27, y: 49 },
  { x: 52, y: 35 },
  { x: 67, y: 15 },
] as const;
const ICONS = ["search", "puzzle", "target", "branch", "shield", "flag"] as const;

function levelStars(l: QuestLevel | undefined): number {
  if (!l || !isLevelDone(l)) return 0;
  const scores = l.missions.map((m) => m.result?.score).filter((s): s is number => typeof s === "number");
  return scores.length ? stars(scores.reduce((a, b) => a + b, 0) / scores.length) : 3;
}

export default function QuestPage() {
  const ai = useAIStatus();
  const [open, setOpen] = useState<{ level: number; id: string } | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [generating, setGenerating] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  return (
    <RequireProfile>
      {(s) => {
        const role = s.targetRoleId ? getRole(s.targetRoleId) : undefined;
        if (!role) {
          return (
            <EmptyState
              icon="target"
              title="קודם בוחרים תפקיד יעד"
              text="המסלול נבנה סביב התפקיד שבחרת. אחרי שתבחר/י תפקיד, תקבל/י את משימות רמה 1."
              action={<LinkButton href="/recommendations">לבחירת תפקיד</LinkButton>}
            />
          );
        }
        const quest = s.quests?.[role.id];
        const stats = questStats(quest);
        const toGenerate = nextLevelToGenerate(quest);

        const stateOf = (n: number): NodeState => {
          const l = quest?.levels.find((x) => x.level === n);
          if (l) return isLevelDone(l) ? "done" : "current";
          return toGenerate === n ? "current" : "locked";
        };
        const nodes: MapNode[] = [
          ...LEVEL_ARC.map((a, i) => ({
            id: a.level,
            label: a.title,
            icon: ICONS[i],
            state: stateOf(a.level),
            stars: levelStars(quest?.levels.find((x) => x.level === a.level)),
            ...POS[i],
          })),
          { id: 6, label: "סיום ההכנה", icon: ICONS[5], state: stats.allDone ? ("done" as const) : ("locked" as const), stars: 0, ...POS[5] },
        ];
        const current = stats.allDone ? 6 : stats.currentLevel;
        const selected = picked ?? current;

        const openMission = open ? quest?.levels.find((l) => l.level === open.level)?.missions.find((m) => m.id === open.id) : undefined;
        if (open && openMission) {
          const src = quest?.levels.find((l) => l.level === open.level)?.source;
          return <MissionPlayer roleId={role.id} level={open.level} mission={openMission} source={src} aiAvailable={ai.available} onClose={() => setOpen(null)} />;
        }

        const generate = async (n: number) => {
          if (generating) return;
          setGenerating(true);
          setNote(null);
          let lvl: QuestLevel | null = null;
          if (ai.available) {
            const res = await requestLevel(role.id, n, s.user.profile_data, quest);
            if (res.ok) lvl = res.level;
            else setNote("ה-AI לא הצליח ליצור את הרמה כרגע, ולכן נפתחה רמה עם משימות מובנות.");
          }
          lvl ??= buildCuratedLevel(role, n);
          if (lvl) {
            actions.addQuestLevel(role.id, lvl);
            setPicked(null);
          }
          setGenerating(false);
        };

        const sel = nodes.find((n) => n.id === selected) ?? nodes[0];
        const selLevel = quest?.levels.find((l) => l.level === selected);
        const isSummit = selected === 6;
        const arc = LEVEL_ARC.find((a) => a.level === selected);
        const nextTodo = selLevel?.missions.find((m) => m.status === "todo");
        const missionsInLevel = selLevel?.missions.length ?? 3;
        const last = quest?.levels[quest.levels.length - 1];
        const partial = last && !isLevelDone(last) ? last.missions.filter((m) => m.status === "done").length / last.missions.length : 0;
        const progress = ((stats.completedLevels + partial) / MAX_LEVEL) * 100;

        let action: React.ReactNode;
        if (isSummit) {
          action = <Button variant="secondary" size="lg" className="w-full" disabled>{stats.allDone ? "סיימת את כל הרמות" : "נפתח אחרי רמה 5"}</Button>;
        } else if (sel.state === "locked") {
          action = <Button variant="secondary" size="lg" className="w-full" disabled icon="lock">נפתח אחרי רמה {selected - 1}</Button>;
        } else if (!selLevel) {
          action = (
            <Button variant="secondary" size="lg" className="w-full bg-[#f4ead0] text-ink hover:bg-white" disabled={generating || ai.loading} onClick={() => generate(selected)}>
              {generating ? "פותח את הרמה…" : `פתיחת רמה ${selected}`} <Icon name="route" className="size-4 rotate-180" />
            </Button>
          );
        } else if (nextTodo) {
          action = (
            <Button variant="secondary" size="lg" className="w-full bg-[#f4ead0] text-ink hover:bg-white" onClick={() => setOpen({ level: selected, id: nextTodo.id })}>
              {selLevel.missions.some((m) => m.status === "done") ? "המשך משימה" : "התחל משימה"} <Icon name="route" className="size-4 rotate-180" />
            </Button>
          );
        } else {
          action = (
            <Button variant="secondary" size="lg" className="w-full bg-[#f4ead0] text-ink hover:bg-white" onClick={() => setOpen({ level: selected, id: selLevel.missions[0].id })}>
              סקירת התוצאות
            </Button>
          );
        }

        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold sm:text-4xl">מסלול ההכנה</h1>
                <p className="mt-1 max-w-md text-sm text-muted">
                  כל רמה היא שלב במסע אל התפקיד {role.title}. משלימים משימות, צוברים נקודות ופותחים את הרמה הבאה.
                </p>
              </div>
              <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface px-4 py-2.5">
                <div className="text-center">
                  <div className="flex items-center gap-1 text-xl font-bold"><span className="text-warn">★</span>{stats.xp}</div>
                  <div className="text-xs text-muted">נקודות</div>
                </div>
                <div className="h-8 w-px bg-line" />
                <div className="min-w-28">
                  <div className="text-sm font-semibold">רמה {stats.allDone ? MAX_LEVEL : stats.currentLevel} מתוך {MAX_LEVEL}</div>
                  <ProgressBar className="mt-1.5" value={progress} label="התקדמות במסלול" />
                </div>
              </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-[20rem_1fr]">
              {/* Side panel (first column = right side in RTL) */}
              <div className="order-2 space-y-4 lg:order-1">
                <div className="rounded-3xl bg-gradient-to-br from-accent to-accent-strong p-5 text-[#f4ead0] shadow-lg">
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/10">
                      <Icon name={isSummit ? "flag" : sel.icon} className="size-8" />
                    </span>
                    <div className="text-end">
                      <p className="text-sm opacity-80">{isSummit ? "היעד" : `רמה ${selected} · ${missionsInLevel} משימות`}</p>
                      <h2 className="text-2xl font-bold">{isSummit ? "סיום ההכנה" : arc?.title}</h2>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed opacity-90">
                    {isSummit
                      ? "בסיום חמש הרמות תהיה לך תמונה ברורה של מה למדת, מה עוד כדאי לחזק ומה לברר מול גורם רשמי."
                      : arc?.theme}
                  </p>
                  <div className="mt-4">{action}</div>
                  {selLevel && (
                    <p className="mt-3 text-center text-xs opacity-75">
                      {selLevel.source === "curated" ? "משימות מובנות שנכתבו מראש" : "משימות שנוצרו ב-AI"}
                    </p>
                  )}
                </div>

                {!isSummit && (
                  <Card>
                    <h3 className="font-semibold">פרס על השלמה</h3>
                    <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                      <div className="rounded-xl bg-surface-2 p-3 text-center">
                        <div className="font-bold"><span className="text-warn">★</span> +{XP_PER_MISSION(selected) * missionsInLevel}</div>
                        <div className="text-xs text-muted">נקודות</div>
                      </div>
                      <div className="rounded-xl bg-surface-2 p-3 text-center">
                        <div className="font-bold">{selected < MAX_LEVEL ? `רמה ${selected + 1}` : "סיום המסלול"}</div>
                        <div className="text-xs text-muted">{selected < MAX_LEVEL ? "נפתחת" : "הושג"}</div>
                      </div>
                    </div>
                  </Card>
                )}

                {!isSummit && (
                  <Card>
                    <h3 className="font-semibold">שלבי המשימה</h3>
                    <ul className="mt-3 space-y-2">
                      {selLevel ? (
                        selLevel.missions.map((m) => {
                          const done = m.status === "done";
                          return (
                            <li key={m.id}>
                              <button
                                type="button"
                                onClick={() => setOpen({ level: selected, id: m.id })}
                                className="flex w-full items-center gap-3 rounded-xl bg-surface-2/70 px-3 py-2.5 text-start text-sm hover:bg-surface-2"
                              >
                                <span className={cn("grid size-6 shrink-0 place-items-center rounded-md border", done ? "border-accent bg-accent text-bg" : "border-line-strong bg-surface")}>
                                  {done && <Icon name="check" className="size-4" />}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate">{m.title}</span>
                                  <span className="text-xs text-muted">{m.kind === "quiz" ? "חידון" : "משימה כתובה"} · {m.minutes} דק׳</span>
                                </span>
                                {done && m.result?.score !== undefined && <span className="text-xs font-semibold text-ok">{m.result.score}%</span>}
                              </button>
                            </li>
                          );
                        })
                      ) : (
                        [1, 2, 3].map((i) => (
                          <li key={i} className="flex items-center gap-3 rounded-xl bg-surface-2/50 px-3 py-2.5 text-sm text-faint">
                            <span className="grid size-6 place-items-center rounded-md border border-line-strong bg-surface" />
                            {sel.state === "locked" ? "ייפתח בהמשך" : "יופיע אחרי פתיחת הרמה"}
                          </li>
                        ))
                      )}
                    </ul>
                  </Card>
                )}
                {note && (
                  <p className="flex items-start gap-1.5 text-sm text-warn" role="status">
                    <Icon name="alert" className="mt-0.5 size-4 shrink-0" /> {note}
                  </p>
                )}
              </div>

              <div className="order-1 lg:order-2">
                <RouteMap nodes={nodes} selected={selected} onSelect={setPicked} />
              </div>
            </div>

            {stats.allDone && (
              <Card>
                <h2 className="font-semibold">סיימת את כל חמש הרמות 🎉</h2>
                <p className="mt-1 text-sm text-muted">סיום הרמות משקף את ההתקדמות שלך בהכנה בתוך PIVOT בלבד. הוא אינו מדד להתאמה לתפקיד או לקבלה אליו. לפרטים רשמיים יש לפנות לגורמים המוסמכים.</p>
              </Card>
            )}
            <p className="text-xs text-faint">
              {ai.available ? "משימות הרמות נוצרות ב-AI ועלולות להכיל טעויות; אם ה-AI אינו זמין נפתחת רמה מובנית." : "ה-AI אינו מחובר כרגע, ולכן המשימות מובנות ונכתבו מראש."} התוכן מבוסס על תיאור כללי של התפקיד (נתוני דוגמה, לא מאומתים). הרמה מציינת התקדמות בהכנה ואינה סיכוי קבלה.
            </p>
          </div>
        );
      }}
    </RequireProfile>
  );
}
