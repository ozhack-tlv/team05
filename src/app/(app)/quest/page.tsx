"use client";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { MissionPlayer } from "@/components/mission-player";
import { RequireProfile } from "@/components/require-profile";
import { RouteMap, layoutNodes, type MapNode, type NodeState } from "@/components/route-map";
import { useAIStatus } from "@/components/trust";
import { Badge, Button, Card, EmptyState, LinkButton, ProgressBar, inputClass } from "@/components/ui";
import { ROLES, getRole } from "@/lib/data/roles";
import { FitnessInvite } from "@/components/combat-fitness";
import { shouldInviteToFitness } from "@/lib/fitness";
import { requestLevel, requestPlan } from "@/lib/quest/client";
import { buildCuratedLevel } from "@/lib/quest/curated";
import {
  PHASES,
  XP_PER_MISSION,
  daysUntil,
  isLevelDone,
  levelIndex,
  nextIndexToGenerate,
  phaseGap,
  phaseLevels,
  phaseMeta,
  phaseProgress,
  planFor,
  questStats,
  stars,
  todayISO,
} from "@/lib/quest/quest";
import { actions } from "@/lib/storage/store";
import type { Phase, Quest, QuestLevel } from "@/lib/types";
import { cn } from "@/lib/utils";

const ICONS = ["search", "puzzle", "target", "branch", "shield", "puzzle"] as const;

function levelStars(l: QuestLevel | undefined): number {
  if (!l || !isLevelDone(l)) return 0;
  const scores = l.missions.map((m) => m.result?.score).filter((s): s is number => typeof s === "number");
  return scores.length ? stars(scores.reduce((a, b) => a + b, 0) / scores.length) : 3;
}

export default function QuestPage() {
  const ai = useAIStatus();
  const [phase, setPhase] = useState<Phase>("tzav");
  const [open, setOpen] = useState<{ level: number; id: string } | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [generating, setGenerating] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [switching, setSwitching] = useState(false);
  const [newRole, setNewRole] = useState("");

  return (
    <RequireProfile>
      {(s) => {
        const role = s.targetRoleId ? getRole(s.targetRoleId) : undefined;
        if (!role) {
          return (
            <EmptyState
              icon="target"
              title="קודם בוחרים תפקיד יעד"
              text="המסע נבנה סביב התפקיד שבחרת. אחרי שתבחר/י תפקיד, תוכל/י להתחיל ברמה הראשונה."
              action={<LinkButton href="/recommendations">לבחירת תפקיד</LinkButton>}
            />
          );
        }
        const quest = s.quests?.[role.id];
        const previousQuest = quest?.from_role_id ? s.quests?.[quest.from_role_id] : undefined;
        const previousRole = quest?.from_role_id ? getRole(quest.from_role_id) : undefined;
        const dates = s.journey?.dates ?? {};
        const stats = questStats(quest);

        // ----- the selected phase -----
        const meta = phaseMeta(phase);
        const plan = planFor(quest, phase);
        const prog = phaseProgress(quest, phase);
        const levels = phaseLevels(quest, phase);
        const toGenerate = nextIndexToGenerate(quest, phase);
        const stateOf = (i: number): NodeState => {
          const l = levels.find((x) => levelIndex(x) === i);
          if (l) return isLevelDone(l) ? "done" : "current";
          return toGenerate === i ? "current" : "locked";
        };
        const pos = layoutNodes(plan.length + 1);
        const nodes: MapNode[] = [
          ...plan.map((p, i) => ({
            id: i + 1,
            label: p.title,
            icon: ICONS[i % ICONS.length],
            state: stateOf(i + 1),
            stars: levelStars(levels.find((x) => levelIndex(x) === i + 1)),
            ...pos[i],
          })),
          { id: plan.length + 1, summit: true, label: meta.summit, icon: "flag" as const, state: prog.done ? ("done" as const) : ("locked" as const), stars: 0, ...pos[plan.length] },
        ];
        const summitId = plan.length + 1;
        const selected = Math.min(picked ?? (prog.done ? summitId : prog.current), summitId);
        const isSummit = selected === summitId;
        const sel = nodes[selected - 1];
        const selLevel = levels.find((l) => levelIndex(l) === selected);
        const planItem = plan[selected - 1];
        const nextTodo = selLevel?.missions.find((m) => m.status === "todo");
        const missionsInLevel = selLevel?.missions.length ?? 3;

        const openMission = open ? quest?.levels.find((l) => l.level === open.level)?.missions.find((m) => m.id === open.id) : undefined;
        if (open && openMission) {
          const src = quest?.levels.find((l) => l.level === open.level)?.source;
          return <MissionPlayer roleId={role.id} level={open.level} mission={openMission} source={src} aiAvailable={ai.available} onClose={() => setOpen(null)} />;
        }

        const choosePhase = (p: Phase) => {
          setPhase(p);
          setPicked(null);
          setNote(null);
        };

        const generate = async (index: number) => {
          if (generating) return;
          setGenerating(true);
          setNote(null);
          let working: Quest | undefined = quest;
          // The first time a phase is opened, the AI decides how many levels it needs for this role.
          if (index === 1 && phaseLevels(quest, phase).length === 0 && !quest?.plans?.[phase] && ai.available) {
            const res = await requestPlan(role.id, phase, s.user.profile_data, quest, previousQuest, daysUntil(dates[phase]), previousRole?.title);
            if (res.ok) {
              actions.setQuestPlan(role.id, phase, res.plan);
              working = { ...(quest ?? { id: "", role_id: role.id, levels: [], created_at: "", updated_at: "" }), plans: { ...quest?.plans, [phase]: res.plan } };
            }
          }
          let lvl: QuestLevel | null = null;
          if (ai.available) {
            const res = await requestLevel(role.id, phase, index, s.user.profile_data, working, previousQuest, previousRole?.title);
            if (res.ok) lvl = res.level;
            else setNote("ה-AI לא הצליח ליצור את הרמה כרגע, ולכן נפתחה רמה עם משימות מובנות.");
          }
          lvl ??= buildCuratedLevel(role, phase, index, working);
          if (lvl) {
            actions.addQuestLevel(role.id, lvl);
            setPicked(null);
          }
          setGenerating(false);
        };

        let action: React.ReactNode;
        const btn = "w-full bg-[#f4ead0] text-ink hover:bg-white";
        if (isSummit) {
          action = <Button variant="secondary" size="lg" className="w-full" disabled>{prog.done ? "סיימת את השלב הזה" : `נפתח אחרי רמה ${plan.length}`}</Button>;
        } else if (sel.state === "locked") {
          action = <Button variant="secondary" size="lg" className="w-full" disabled icon="lock">נפתח אחרי רמה {selected - 1}</Button>;
        } else if (!selLevel) {
          action = (
            <Button variant="secondary" size="lg" className={btn} disabled={generating || ai.loading} onClick={() => generate(selected)}>
              {generating ? "פותח את הרמה…" : `פתיחת רמה ${selected}`} <Icon name="route" className="size-4 rotate-180" />
            </Button>
          );
        } else if (nextTodo) {
          action = (
            <Button variant="secondary" size="lg" className={btn} onClick={() => setOpen({ level: selLevel.level, id: nextTodo.id })}>
              {selLevel.missions.some((m) => m.status === "done") ? "המשך משימה" : "התחל משימה"} <Icon name="route" className="size-4 rotate-180" />
            </Button>
          );
        } else {
          action = (
            <Button variant="secondary" size="lg" className={btn} onClick={() => setOpen({ level: selLevel.level, id: selLevel.missions[0].id })}>
              סקירת התוצאות
            </Button>
          );
        }

        const confirmSwitch = () => {
          if (!newRole) return;
          actions.switchActualRole(newRole);
          setSwitching(false);
          setNewRole("");
          setPhase("tzav");
          setPicked(null);
        };

        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold sm:text-4xl">המסע שלי</h1>
                <p className="mt-1 max-w-md text-sm text-muted">
                  שלושה שלבים בדרך אל התפקיד {role.title}. כל השלבים פתוחים; בתוך שלב פותחים רמה אחרי רמה.
                </p>
              </div>
              <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface px-4 py-2.5">
                <div className="text-center">
                  <div className="flex items-center gap-1 text-xl font-bold"><span className="text-warn">★</span>{stats.xp}</div>
                  <div className="text-xs text-muted">נקודות</div>
                </div>
                <div className="h-8 w-px bg-line" />
                <div className="min-w-28">
                  <div className="text-sm font-semibold">{stats.levelsDone} מתוך {stats.totalLevels} רמות</div>
                  <ProgressBar className="mt-1.5" value={stats.pct} label="התקדמות במסע" />
                </div>
              </div>
            </div>

            {previousRole && (
              <p className="rounded-2xl border border-line bg-surface-2/60 px-4 py-3 text-sm text-muted">
                המסע הזה ממשיך את ההכנה שלך לתפקיד {previousRole.title}: הנקודות שצברת נשמרו{quest?.carriedXp ? ` (${quest.carriedXp})` : ""}, וההכנה הקודמת נשמרת במערכת.
              </p>
            )}

            {/* Phases: all open, sorted by event */}
            <div className="grid gap-3 md:grid-cols-3">
              {PHASES.map((p) => {
                const pp = phaseProgress(quest, p.id);
                const iso = dates[p.id];
                const days = daysUntil(iso);
                const gap = phaseGap(quest, p.id, iso);
                const active = p.id === phase;
                return (
                  <div key={p.id} className={cn("rounded-2xl border bg-surface p-4 transition", active ? "border-accent ring-2 ring-accent/30" : "border-line")}>
                    <button type="button" onClick={() => choosePhase(p.id)} aria-pressed={active} className="w-full text-start">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-bold">{p.title}</h2>
                        {pp.done ? <Badge tone="ok" icon="check">הושלם</Badge> : <span className="text-xs text-muted">{pp.levelsDone}/{pp.total}</span>}
                      </div>
                      <p className="mt-1 text-xs text-muted">{p.blurb}</p>
                      <ProgressBar className="mt-3" value={pp.pct} label={`התקדמות ${p.title}`} />
                    </button>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <label className="flex items-center gap-1.5 text-xs text-muted">
                        <Icon name="calendar" className="size-4" />
                        <span className="sr-only">תאריך {p.summit}</span>
                        <input
                          type="date"
                          value={iso ?? ""}
                          min={todayISO()}
                          aria-label={`תאריך ${p.summit}`}
                          onChange={(e) => actions.setEventDate(p.id, e.target.value || null)}
                          className={cn(inputClass, "h-8 w-auto px-2 py-0 text-xs")}
                        />
                      </label>
                      {iso && days !== null && days >= 0 && <span className="text-xs font-semibold text-accent">{days === 0 ? "היום!" : `עוד ${days} ימים`}</span>}
                    </div>
                    {gap && (
                      <p className="mt-2 flex items-start gap-1.5 text-xs text-warn" role="status">
                        <Icon name="alert" className="mt-0.5 size-3.5 shrink-0" />
                        האירוע עבר לפני {gap.daysAgo} ימים ונשארו {gap.levelsLeft} רמות. אפשר להמשיך להשלים אותן, וכדאי לעדכן את התאריך אם השתנה.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="-mt-2 text-xs text-faint">התאריכים אופציונליים: הם משמשים רק לספירה לאחור ולתזכורת על פער, ולא נועלים או פותחים רמות.</p>

            {meta.note && (
              <p className="flex items-start gap-2 rounded-2xl border border-warn/40 bg-warn/10 px-4 py-3 text-sm">
                <Icon name="alert" className="mt-0.5 size-4 shrink-0 text-warn" /> {meta.note}
              </p>
            )}

            <div className="grid gap-5 lg:grid-cols-[20rem_1fr]">
              {/* Side panel (first column = right side in RTL) */}
              <div className="order-2 space-y-4 lg:order-1">
                <div className="rounded-3xl bg-gradient-to-br from-accent to-accent-strong p-5 text-[#f4ead0] shadow-lg">
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/10">
                      <Icon name={isSummit ? "flag" : sel.icon} className="size-8" />
                    </span>
                    <div className="text-end">
                      <p className="text-sm opacity-80">{isSummit ? meta.title : `${meta.short} · רמה ${selected} מתוך ${plan.length}`}</p>
                      <h2 className="text-2xl font-bold">{isSummit ? meta.summit : planItem?.title}</h2>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed opacity-90">
                    {isSummit ? `בסיום כל הרמות תהיה לך תמונה ברורה של מה למדת, מה עוד כדאי לחזק ומה לברר מול גורם רשמי לפני ${meta.summit}.` : planItem?.theme}
                  </p>
                  <div className="mt-4">{action}</div>
                  {selLevel && (
                    <p className="mt-3 text-center text-xs opacity-75">{selLevel.source === "curated" ? "משימות מובנות שנכתבו מראש" : "משימות שנוצרו ב-AI"}</p>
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
                        <div className="font-bold">{selected < plan.length ? `רמה ${selected + 1}` : meta.summit}</div>
                        <div className="text-xs text-muted">{selected < plan.length ? "נפתחת" : "הושג"}</div>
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
                                onClick={() => setOpen({ level: selLevel.level, id: m.id })}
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
                <h2 className="font-semibold">סיימת את כל שלבי המסע 🎉</h2>
                <p className="mt-1 text-sm text-muted">סיום הרמות משקף את ההתקדמות שלך בהכנה בתוך PIVOT בלבד. הוא אינו מדד להתאמה לתפקיד או לקבלה אליו. לפרטים רשמיים יש לפנות לגורמים המוסמכים.</p>
              </Card>
            )}

            {shouldInviteToFitness(s) && <FitnessInvite />}

            {/* Placed in a different role */}
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold">קיבלת תפקיד אחר?</h2>
                  <p className="text-sm text-muted">אפשר לעבור למסע של התפקיד החדש בכל רגע. הנקודות והתוצאות שצברת נשמרות.</p>
                </div>
                {!switching && <Button variant="secondary" onClick={() => setSwitching(true)}>עבר/ה לתפקיד אחר</Button>}
              </div>
              {switching && (
                <div className="mt-4 space-y-3">
                  <label className="block text-sm font-medium" htmlFor="new-role">התפקיד החדש</label>
                  <select id="new-role" value={newRole} onChange={(e) => setNewRole(e.target.value)} className={inputClass}>
                    <option value="">בחירת תפקיד…</option>
                    {ROLES.filter((r) => r.id !== role.id).map((r) => (
                      <option key={r.id} value={r.id}>{r.title}</option>
                    ))}
                  </select>
                  <p className="text-xs text-muted">
                    יפתח מסע חדש לתפקיד שבחרת, והנקודות שצברת עד עכשיו עוברות איתך. ההכנה הקודמת נשמרת, ואפשר לחזור אליה דרך בחירת התפקיד הקודם. המידע על התפקיד הוא נתוני דוגמה ולא מאומת.
                  </p>
                  <div className="flex gap-2">
                    <Button disabled={!newRole} onClick={confirmSwitch}>מעבר למסע החדש</Button>
                    <Button variant="ghost" onClick={() => { setSwitching(false); setNewRole(""); }}>ביטול</Button>
                  </div>
                </div>
              )}
            </Card>

            <p className="text-xs text-faint">
              {ai.available ? "משימות הרמות נוצרות ב-AI ועלולות להכיל טעויות; אם ה-AI אינו זמין נפתחת רמה מובנית." : "ה-AI אינו מחובר כרגע, ולכן המשימות מובנות ונכתבו מראש."} התוכן מבוסס על תיאור כללי של התפקיד (נתוני דוגמה, לא מאומתים). הרמה מציינת התקדמות בהכנה ואינה סיכוי קבלה.
            </p>
          </div>
        );
      }}
    </RequireProfile>
  );
}
