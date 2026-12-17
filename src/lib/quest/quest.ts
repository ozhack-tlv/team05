/**
 * Quest logic (pure, shared by client and server): level structure, validation of
 * AI-generated content, scoring, unlocking. The AI only proposes content; nothing
 * it returns is trusted until it passes `parseGeneratedLevel`.
 */
import type { Mission, Quest, QuestLevel, QuizQuestion, SkillId } from "@/lib/types";
import { uid } from "@/lib/utils";

export const MAX_LEVEL = 5;

/** Fixed progression arc. The AI fills each level with role-specific missions. */
export const LEVEL_ARC: { level: number; title: string; theme: string }[] = [
  { level: 1, title: "מכירים את התפקיד", theme: "להבין במה התפקיד עוסק ומה נדרש כדי להתכונן אליו." },
  { level: 2, title: "בונים בסיס", theme: "יסודות הידע והמיומנויות שהתפקיד נשען עליהם." },
  { level: 3, title: "מתרגלים", theme: "תרגול ממוקד ברמת קושי בינונית של המיומנויות המרכזיות." },
  { level: 4, title: "מיישמים", theme: "תרחישים ומשימות מורכבות שמשלבות כמה מיומנויות." },
  { level: 5, title: "שיא ההכנה", theme: "אתגרים ברמה הגבוהה ביותר וסיכום ההכנה האישית." },
];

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
export function parseGeneratedLevel(raw: unknown, level: number, now = new Date().toISOString()): QuestLevel | null {
  const arc = LEVEL_ARC.find((a) => a.level === level);
  if (!arc || !raw || typeof raw !== "object") return null;
  const list = (raw as Record<string, unknown>).missions;
  if (!Array.isArray(list) || list.length < 3 || list.length > 4) return null;
  const missions = list.map(parseMission);
  if (missions.some((m) => m === null)) return null;
  const ms = missions as Mission[];
  if (!ms.some((m) => m.kind === "quiz")) return null;
  return { level, title: arc.title, theme: arc.theme, generated_at: now, source: "ai", missions: ms };
}

// ---------- Scoring & progression ----------

export function quizScore(questions: QuizQuestion[], answers: number[]): number {
  const right = questions.filter((q, i) => answers[i] === q.correctIndex).length;
  return Math.round((right / questions.length) * 100);
}

export const stars = (score: number) => (score >= 80 ? 3 : score >= 60 ? 2 : 1);

export const isLevelDone = (l: QuestLevel) => l.missions.every((m) => m.status === "done");

export const XP_PER_MISSION = (level: number) => 10 * level;

export function questStats(q: Quest | undefined) {
  const levels = q?.levels ?? [];
  const missions = levels.flatMap((l) => l.missions);
  const done = missions.filter((m) => m.status === "done");
  const xp = levels.reduce((a, l) => a + l.missions.filter((m) => m.status === "done").length * XP_PER_MISSION(l.level), 0);
  const completedLevels = levels.filter(isLevelDone).length;
  const currentLevel = levels.length === 0 ? 1 : isLevelDone(levels[levels.length - 1]) ? Math.min(levels.length + 1, MAX_LEVEL) : levels.length;
  const allDone = levels.length === MAX_LEVEL && completedLevels === MAX_LEVEL;
  return { xp, missionsDone: done.length, missionsTotal: missions.length, completedLevels, currentLevel, allDone };
}

/** The next level that needs generating (previous one finished), or null. */
export function nextLevelToGenerate(q: Quest | undefined): number | null {
  if (!q || q.levels.length === 0) return 1;
  const last = q.levels[q.levels.length - 1];
  if (!isLevelDone(last) || last.level >= MAX_LEVEL) return null;
  return last.level + 1;
}

/** Compact, non-identifying performance summary sent to the AI so the next level adapts. */
export function performanceSummary(q: Quest | undefined): string {
  if (!q) return "אין עדיין היסטוריה.";
  const lines: string[] = [];
  for (const l of q.levels) {
    for (const m of l.missions) {
      if (m.status !== "done" || !m.result) continue;
      lines.push(
        m.kind === "quiz"
          ? `רמה ${l.level} · ${m.title} (${m.skill ?? "כללי"}): ציון ${m.result.score}`
          : `רמה ${l.level} · ${m.title} (${m.skill ?? "כללי"}): משימה פתוחה הושלמה`,
      );
    }
  }
  return lines.length ? lines.slice(-12).join("\n") : "אין עדיין היסטוריה.";
}

export function emptyQuest(roleId: string): Quest {
  const now = new Date().toISOString();
  return { id: uid(), role_id: roleId, levels: [], created_at: now, updated_at: now };
}
