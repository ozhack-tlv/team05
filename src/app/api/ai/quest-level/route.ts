import { getRole } from "@/lib/data/roles";
import { getProvider } from "@/lib/ai/provider";
import { json, rateLimited, readJson, str } from "@/lib/ai/guard";
import { parseGeneratedLevel } from "@/lib/quest/quest";

export const maxDuration = 120;

const PHASES = ["tzav", "meah", "enlist"] as const;

/** Generates the missions of one level. The model output is validated before it reaches the client. */
export async function POST(req: Request) {
  const provider = await getProvider();
  if (!provider) return json(503, { error: "ai_unavailable" });
  if (rateLimited(req)) return json(429, { error: "rate_limited" });

  const body = await readJson(req, 16_000);
  const roleId = str(body?.roleId, 64);
  const role = roleId ? getRole(roleId) : undefined;
  const phase = PHASES.find((p) => p === body?.phase);
  const num = (v: unknown, max: number) => (typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= max ? v : 0);
  const level = num(body?.level, 200);
  const levelIndex = num(body?.levelIndex, 6);
  const levelCount = num(body?.levelCount, 6);
  const levelTitle = str(body?.levelTitle, 80);
  const levelTheme = str(body?.levelTheme, 260);
  const profileSummary = str(body?.profileSummary, 1500);
  const performance = typeof body?.performance === "string" ? body.performance.slice(0, 2500) : "";
  const previousRoleTitle = str(body?.previousRoleTitle, 80) || undefined;
  const existingTitles = Array.isArray(body?.existingTitles)
    ? body.existingTitles.filter((t): t is string => typeof t === "string" && t.length <= 120).slice(0, 40)
    : [];
  if (!role || !phase || !level || !levelIndex || !levelCount || levelIndex > levelCount || !levelTitle || !levelTheme || !profileSummary) {
    return json(400, { error: "invalid_input" });
  }

  // One retry: malformed model output is the most common failure and is usually transient.
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const raw = await provider.generateLevel({ role, phase, levelIndex, levelCount, levelTitle, levelTheme, profileSummary, performance, existingTitles, previousRoleTitle });
      const parsed = parseGeneratedLevel(raw, { level, phase, index: levelIndex, title: levelTitle, theme: levelTheme });
      if (parsed) return json(200, { level: parsed, provider: provider.name });
      console.error("[ai/quest-level] invalid model output (attempt", attempt + 1, ")");
    } catch (e) {
      console.error("[ai/quest-level]", e);
    }
  }
  return json(502, { error: "ai_failed" });
}
