import { getRole } from "@/lib/data/roles";
import { getProvider } from "@/lib/ai/provider";
import { json, rateLimited, readJson, str } from "@/lib/ai/guard";

export async function POST(req: Request) {
  const provider = await getProvider();
  if (!provider) return json(503, { error: "ai_unavailable" });
  if (rateLimited(req)) return json(429, { error: "rate_limited" });

  const body = await readJson(req, 8_000);
  const roleId = str(body?.roleId, 64);
  const role = roleId ? getRole(roleId) : undefined;
  const missionTitle = str(body?.missionTitle, 120);
  const prompt = str(body?.prompt, 900);
  const answer = str(body?.answer, 2000);
  if (!role || !missionTitle || !prompt || !answer) return json(400, { error: "invalid_input" });

  try {
    const text = await provider.reviewAnswer({ role, missionTitle, prompt, answer });
    return json(200, { text, provider: provider.name });
  } catch (e) {
    console.error("[ai/mission-feedback]", e);
    return json(502, { error: "ai_failed" });
  }
}
