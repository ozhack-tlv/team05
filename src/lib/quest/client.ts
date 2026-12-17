import { profileSummary } from "@/lib/ai/summary";
import type { Phase, PlanItem, ProfileData, Quest, QuestLevel } from "@/lib/types";
import { nextLevelNumber, performanceSummary, planFor } from "./quest";

export type LevelResult = { ok: true; level: QuestLevel } | { ok: false; error: "unavailable" | "rate_limited" | "failed" };

async function post(path: string, body: unknown) {
  try {
    return await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    return null;
  }
}

export type PlanResult = { ok: true; plan: PlanItem[] } | { ok: false; error: "unavailable" | "rate_limited" | "failed" };

function errorOf(res: Response | null): "unavailable" | "rate_limited" | "failed" {
  return res?.status === 503 ? "unavailable" : res?.status === 429 ? "rate_limited" : "failed";
}

/** Asks the AI how many levels a phase should have for this role. */
export async function requestPlan(roleId: string, phase: Phase, profile: ProfileData, quest: Quest | undefined, previous: Quest | undefined, daysLeft: number | null, previousRoleTitle?: string): Promise<PlanResult> {
  const res = await post("/api/ai/quest-plan", {
    roleId,
    phase,
    profileSummary: profileSummary(profile) || "לא הוזנו פרטים",
    performance: performanceSummary(quest, previous),
    daysLeft: daysLeft ?? undefined,
    previousRoleTitle,
  });
  if (!res || !res.ok) return { ok: false, error: errorOf(res) };
  const data = (await res.json()) as { plan?: PlanItem[] };
  return data.plan ? { ok: true, plan: data.plan } : { ok: false, error: "failed" };
}

export async function requestLevel(
  roleId: string,
  phase: Phase,
  index: number,
  profile: ProfileData,
  quest: Quest | undefined,
  previous: Quest | undefined,
  previousRoleTitle?: string,
): Promise<LevelResult> {
  const plan = planFor(quest, phase);
  const item = plan[index - 1];
  if (!item) return { ok: false, error: "failed" };
  const res = await post("/api/ai/quest-level", {
    roleId,
    phase,
    level: nextLevelNumber(quest),
    levelIndex: index,
    levelCount: plan.length,
    levelTitle: item.title,
    levelTheme: item.theme,
    profileSummary: profileSummary(profile) || "לא הוזנו פרטים",
    performance: performanceSummary(quest, previous),
    existingTitles: [...(quest?.levels ?? []), ...(previous?.levels ?? [])].flatMap((l) => l.missions.map((m) => m.title)),
    previousRoleTitle,
  });
  if (!res || !res.ok) return { ok: false, error: errorOf(res) };
  const data = (await res.json()) as { level?: QuestLevel };
  return data.level ? { ok: true, level: data.level } : { ok: false, error: "failed" };
}

/** Returns feedback text, or null when the AI could not review (the mission still completes). */
export async function requestFeedback(roleId: string, missionTitle: string, prompt: string, answer: string): Promise<string | null> {
  const res = await post("/api/ai/mission-feedback", { roleId, missionTitle, prompt, answer });
  if (!res || !res.ok) return null;
  return ((await res.json()) as { text?: string }).text ?? null;
}
