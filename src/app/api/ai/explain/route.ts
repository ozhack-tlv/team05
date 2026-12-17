import { getRole } from "@/lib/data/roles";
import { getProvider } from "@/lib/ai/provider";
import { json, rateLimited, readJson, str } from "@/lib/ai/guard";

export async function POST(req: Request) {
  const provider = await getProvider();
  if (!provider) return json(503, { error: "ai_unavailable" });
  if (rateLimited(req)) return json(429, { error: "rate_limited" });

  const body = await readJson(req);
  const roleId = str(body?.roleId, 64);
  const profileSummary = str(body?.profileSummary, 1500);
  const factors = Array.isArray(body?.factors)
    ? body.factors.filter((f): f is string => typeof f === "string" && f.length <= 300).slice(0, 8)
    : [];
  const role = roleId ? getRole(roleId) : undefined;
  if (!role || !profileSummary) return json(400, { error: "invalid_input" });

  try {
    const text = await provider.explainMatch({ role, profileSummary, ruleBasedFactors: factors });
    return json(200, { text, provider: provider.name });
  } catch (e) {
    console.error("[ai/explain]", e);
    return json(502, { error: "ai_failed" });
  }
}
