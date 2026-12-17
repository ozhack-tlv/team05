/**
 * Quest logic (pure, shared by client and server): phases, plans, validation of AI-generated
 * content, scoring, unlocking. The AI only proposes content; nothing it returns is trusted
 * until it passes `parseGeneratedLevel` / `parsePlan`.
 */
import type { Mission, Phase, PlanItem, Quest, QuestLevel, QuizQuestion, SkillId } from "@/lib/types";
import { uid } from "@/lib/utils";

// ---------- Phases ----------

export const PHASES: { id: Phase; title: string; short: string; summit: string; blurb: string; note?: string }[] = [
  {
    id: "tzav",
    title: "עד הצו הראשון",
    short: "צו ראשון",
    summit: "הצו הראשון",
    blurb: "מכירים את התחום והתפקיד, בונים בסיס ידע ומיומנויות.",
  },
  {
    id: "meah",
    title: "עד יום המאה",
    short: "יום המאה",
    summit: "יום המאה",
    blurb: "תקשורת, עבודת צוות, הצגה עצמית וחשיבה בקבוצה לקראת הפגישה המקוונת.",
    note: "המשימות כאן מתרגלות כישורים כלליים בלבד. מה שנבדק בפועל ביום המאה נקבע על ידי הצבא, ולכן כדאי לבדוק את הפרטים מול הגורמים הרשמיים.",
  },
  {
    id: "enlist",
    title: "עד הגיוס",
    short: "גיוס",
    summit: "יום הגיוס",
    blurb: "היערכות אישית ומקצועית ליום הגיוס ולתחילת התפקיד.",
  },
];

export const phaseMeta = (p: Phase) => PHASES.find((x) => x.id === p)!;

export const MIN_LEVELS = 3;
export const MAX_LEVELS = 6;

/** Default outline per phase, used when no AI plan exists (and always for older saved quests). */
export const DEFAULT_PLAN: Record<Phase, PlanItem[]> = {
  tzav: [
    { title: "מכירים את התפקיד", theme: "להבין במה התפקיד עוסק ומה נדרש כדי להתכונן אליו." },
    { title: "בונים בסיס", theme: "יסודות הידע והמיומנויות שהתפקיד נשען עליהם." },
    { title: "מתרגלים", theme: "תרגול ממוקד ברמת קושי בינונית של המיומנויות המרכזיות." },
    { title: "מיישמים", theme: "תרחישים ומשימות מורכבות שמשלבות כמה מיומנויות." },
    { title: "שיא ההכנה", theme: "אתגרים ברמה הגבוהה ביותר וסיכום ההכנה האישית." },
  ],
  meah: [
    { title: "מדברים ומקשיבים", theme: "יסודות התקשורת והעבודה בקבוצה, כולל התנהלות בשיחת וידאו." },
    { title: "מציגים את עצמי", theme: "להציג את עצמך בקצרה ובבהירות, ולחשוב בקול בתוך קבוצה." },
    { title: "מתרגלים כקבוצה", theme: "תרחישי צוות ותרגול מסכם לקראת הפגישה המקוונת." },
  ],
  enlist: [
    { title: "מתארגנים לפני הגיוס", theme: "הרגלי למידה, סדר יום ותכנון אישי לפני היום הגדול." },
    { title: "מתמודדים עם שינוי", theme: "לחץ, אי-ודאות והסתגלות לסביבה חדשה." },
    { title: "יוצאים לדרך", theme: "סיכום ההכנה, מה לקחת איתי ומה עוד לברר לפני הגיוס." },
  ],
};

export const planFor = (q: Quest | undefined, phase: Phase): PlanItem[] => q?.plans?.[phase] ?? DEFAULT_PLAN[phase];

const SKILLS: SkillId[] = ["logical", "analytical", "creativity", "problem_solving", "technical", "communication", "teamwork", "leadership", "self_learning"];
const isSkill = (v: unknown): v is SkillId => typeof v === "string" && (SKILLS as string[]).includes(v);

const text = (v: unknown, min: number, max: number): string | null => {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t.length >= min && t.length <= max ? t : null;
};

function parseQuestion(q: unknown): QuizQuestion | null {
  if (!q || typeof q !== "object") return null;
  const o = q as Record<string, unknown>;
  const t = text(o.text, 5, 500);
  const explanation = text(o.explanation, 5, 700);
  const options = Array.isArray(o.options) ? o.options.map((x) => text(x, 1, 250)) : [];
  if (!t || !explanation || options.length < 3 || options.length > 5 || options.some((x) => x === null)) return null;
  if (new Set(options).size !== options.length) return null;
  const idx = o.correctIndex;
  if (typeof idx !== "number" || !Number.isInteger(idx) || idx < 0 || idx >= options.length) return null;
  return { id: uid(), text: t, options: options as string[], correctIndex: idx, explanation };
}

function parseMission(m: unknown): Mission | null {
  if (!m || typeof m !== "object") return null;
  const o = m as Record<string, unknown>;
  const title = text(o.title, 3, 90);
  const goal = text(o.goal, 5, 300);
  const intro = text(o.intro, 10, 900);
  const minutes = typeof o.minutes === "number" ? Math.round(o.minutes) : NaN;
  if (!title || !goal || !intro || !(minutes >= 3 && minutes <= 45)) return null;
  const skill = isSkill(o.skill) ? o.skill : null;
  const tips = Array.isArray(o.tips) ? o.tips.map((x) => text(x, 3, 200)).filter((x): x is string => !!x).slice(0, 4) : [];
  const base = { id: uid(), title, goal, skill, minutes, intro, tips, status: "todo" as const };
  if (o.kind === "quiz") {
    const raw = Array.isArray(o.questions) ? o.questions : [];
    const questions = raw.map(parseQuestion);
    if (questions.length < 3 || questions.length > 6 || questions.some((q) => q === null)) return null;
    return { ...base, kind: "quiz", questions: questions as QuizQuestion[] };
  }
  if (o.kind === "open") {
    const prompt = text(o.prompt, 10, 800);
    return prompt ? { ...base, kind: "open", prompt } : null;
  }
  return null;
}

/** Validates AI output for one level. Returns null unless every mission is well-formed. */
export function parseGeneratedLevel(
  raw: unknown,
  meta: { level: number; phase: Phase; index: number; title: string; theme: string },
  now = new Date().toISOString(),
): QuestLevel | null {
  if (!raw || typeof raw !== "object") return null;
  const list = (raw as Record<string, unknown>).missions;
  if (!Array.isArray(list) || list.length < 3 || list.length > 4) return null;
  const missions = list.map(parseMission);
  if (missions.some((m) => m === null)) return null;
  const ms = missions as Mission[];
  if (!ms.some((m) => m.kind === "quiz")) return null;
  return { level: meta.level, phase: meta.phase, index: meta.index, title: meta.title, theme: meta.theme, generated_at: now, source: "ai", missions: ms };
}

/** Validates an AI-proposed level outline for a phase. */
export function parsePlan(raw: unknown): PlanItem[] | null {
  const list = raw && typeof raw === "object" ? (raw as Record<string, unknown>).levels : null;
  if (!Array.isArray(list) || list.length < MIN_LEVELS || list.length > MAX_LEVELS) return null;
  const items = list.map((x) => {
    if (!x || typeof x !== "object") return null;
    const o = x as Record<string, unknown>;
    const title = text(o.title, 3, 50);
    const theme = text(o.theme, 10, 220);
    return title && theme ? { title, theme } : null;
  });
  if (items.some((i) => i === null)) return null;
  const plan = items as PlanItem[];
  return new Set(plan.map((p) => p.title)).size === plan.length ? plan : null;
}

// ---------- Scoring ----------

export function quizScore(questions: QuizQuestion[], answers: number[]): number {
  const right = questions.filter((q, i) => answers[i] === q.correctIndex).length;
  return Math.round((right / questions.length) * 100);
}

export const stars = (score: number) => (score >= 80 ? 3 : score >= 60 ? 2 : 1);

// ---------- Levels, phases and progress ----------

export const isLevelDone = (l: QuestLevel) => l.missions.every((m) => m.status === "done");
export const levelPhase = (l: QuestLevel): Phase => l.phase ?? "tzav";
export const levelIndex = (l: QuestLevel) => l.index ?? l.level;

/** Points per finished mission grow with the level's position inside its phase. */
export const XP_PER_MISSION = (index: number) => 10 * index;

export function phaseLevels(q: Quest | undefined, phase: Phase): QuestLevel[] {
  return (q?.levels ?? []).filter((l) => levelPhase(l) === phase).sort((a, b) => levelIndex(a) - levelIndex(b));
}

/** Next level of the phase that can be generated (previous finished), or null. */
export function nextIndexToGenerate(q: Quest | undefined, phase: Phase): number | null {
  const levels = phaseLevels(q, phase);
  const total = planFor(q, phase).length;
  if (levels.length === 0) return 1;
  const last = levels[levels.length - 1];
  if (!isLevelDone(last) || levelIndex(last) >= total) return null;
  return levelIndex(last) + 1;
}

export const nextLevelNumber = (q: Quest | undefined) => Math.max(0, ...(q?.levels ?? []).map((l) => l.level)) + 1;

export function phaseProgress(q: Quest | undefined, phase: Phase) {
  const levels = phaseLevels(q, phase);
  const total = planFor(q, phase).length;
  const levelsDone = levels.filter(isLevelDone).length;
  const last = levels[levels.length - 1];
  const partial = last && !isLevelDone(last) ? last.missions.filter((m) => m.status === "done").length / last.missions.length : 0;
  return {
    total,
    levelsDone,
    current: Math.min(levelsDone + 1, total),
    done: levelsDone >= total,
    started: levels.length > 0,
    pct: Math.round(((levelsDone + partial) / total) * 100),
  };
}

export function questStats(q: Quest | undefined) {
  const levels = q?.levels ?? [];
  const missions = levels.flatMap((l) => l.missions);
  const xp = levels.reduce((a, l) => a + l.missions.filter((m) => m.status === "done").length * XP_PER_MISSION(levelIndex(l)), 0) + (q?.carriedXp ?? 0);
  const phases = PHASES.map((p) => ({ id: p.id, ...phaseProgress(q, p.id) }));
  return {
    xp,
    missionsDone: missions.filter((m) => m.status === "done").length,
    missionsTotal: missions.length,
    levelsDone: phases.reduce((a, p) => a + p.levelsDone, 0),
    totalLevels: phases.reduce((a, p) => a + p.total, 0),
    pct: Math.round(phases.reduce((a, p) => a + p.pct, 0) / phases.length),
    allDone: phases.every((p) => p.done),
  };
}

// ---------- Dates ----------

export const todayISO = (now = new Date()) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

/** Whole days from today until the date (negative = passed); null for a missing/invalid date. */
export function daysUntil(iso: string | undefined, now = new Date()): number | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const target = Date.UTC(y, m - 1, d);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86_400_000);
}

/** A phase whose event date has passed but which is not finished: shown to the user as a gap. */
export function phaseGap(q: Quest | undefined, phase: Phase, iso: string | undefined, now = new Date()) {
  const days = daysUntil(iso, now);
  const p = phaseProgress(q, phase);
  if (days === null || days >= 0 || p.done) return null;
  return { daysAgo: -days, levelsLeft: p.total - p.levelsDone };
}

/** Compact, non-identifying performance summary sent to the AI so the next level adapts. */
export function performanceSummary(q: Quest | undefined, previous?: Quest): string {
  const lines: string[] = [];
  const collect = (quest: Quest | undefined, tag: string) => {
    for (const l of quest?.levels ?? []) {
      for (const m of l.missions) {
        if (m.status !== "done" || !m.result) continue;
        const where = `${tag}${phaseMeta(levelPhase(l)).short} רמה ${levelIndex(l)} · ${m.title}`;
        lines.push(m.kind === "quiz" ? `${where}: ציון ${m.result.score}` : `${where}: משימה פתוחה הושלמה`);
      }
    }
  };
  collect(previous, "[תפקיד קודם] ");
  collect(q, "");
  return lines.length ? lines.slice(-14).join("\n") : "אין עדיין היסטוריה.";
}

export function emptyQuest(roleId: string, extra: Partial<Quest> = {}): Quest {
  const now = new Date().toISOString();
  return { id: uid(), role_id: roleId, levels: [], created_at: now, updated_at: now, ...extra };
}
