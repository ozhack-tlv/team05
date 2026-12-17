import { profileSummary } from "@/lib/ai/summary";
import type { ProfileData, Quest, QuestLevel } from "@/lib/types";
import { performanceSummary } from "./quest";

export type LevelResult = { ok: true; level: QuestLevel } | { ok: false; error: "unavailable" | "rate_limited" | "failed" };

async function post(path: string, body: unknown) {
  try {
    return await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    return null;
  }
}

export async function requestLevel(roleId: string, level: number, profile: ProfileData, quest: Quest | undefined): Promise<LevelResult> {
  const res = await post("/api/ai/quest-level", {
    roleId,
    level,
    profileSummary: profileSummary(profile) || "לא הוזנו פרטים",
    performance: performanceSummary(quest),
    existingTitles: (quest?.levels ?? []).flatMap((l) => l.missions.map((m) => m.title)),
  });
  if (!res) return { ok: false, error: "failed" };
  if (res.status === 503) return { ok: false, error: "unavailable" };
  if (res.status === 429) return { ok: false, error: "rate_limited" };
  if (!res.ok) return { ok: false, error: "failed" };
  const data = (await res.json()) as { level?: QuestLevel };
  return data.level ? { ok: true, level: data.level } : { ok: false, error: "failed" };
}

/** Returns feedback text, or null when the AI could not review (the mission still completes). */
export async function requestFeedback(roleId: string, missionTitle: string, prompt: string, answer: string): Promise<string | null> {
  const res = await post("/api/ai/mission-feedback", { roleId, missionTitle, prompt, answer });
  if (!res || !res.ok) return null;
  return ((await res.json()) as { text?: string }).text ?? null;
}
