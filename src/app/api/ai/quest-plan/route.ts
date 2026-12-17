import { getRole } from "@/lib/data/roles";
import { getProvider } from "@/lib/ai/provider";
import { json, rateLimited, readJson, str } from "@/lib/ai/guard";
import { parsePlan } from "@/lib/quest/quest";

export const maxDuration = 60;

const PHASES = ["tzav", "meah", "enlist"] as const;

/** Lets the AI decide how many levels a phase has for this role. Output is validated (3–6 levels). */
export async function POST(req: Request) {
  const provider = await getProvider();
  if (!provider) return json(503, { error: "ai_unavailable" });
  if (rateLimited(req)) return json(429, { error: "rate_limited" });

  const body = await readJson(req, 8_000);
  const roleId = str(body?.roleId, 64);
  const role = roleId ? getRole(roleId) : undefined;
  const phase = PHASES.find((p) => p === body?.phase);
  const profileSummary = str(body?.profileSummary, 1500);
  const performance = typeof body?.performance === "string" ? body.performance.slice(0, 2500) : "";
  const daysLeft = typeof body?.daysLeft === "number" && Number.isFinite(body.daysLeft) ? Math.max(0, Math.min(3000, Math.round(body.daysLeft))) : undefined;
  const previousRoleTitle = str(body?.previousRoleTitle, 80) || undefined;
  if (!role || !phase || !profileSummary) return json(400, { error: "invalid_input" });

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const plan = parsePlan(await provider.planLevels({ role, phase, profileSummary, performance, daysLeft, previousRoleTitle }));
      if (plan) return json(200, { plan, provider: provider.name });
      console.error("[ai/quest-plan] invalid model output (attempt", attempt + 1, ")");
    } catch (e) {
      console.error("[ai/quest-plan]", e);
    }
  }
  return json(502, { error: "ai_failed" });
}
