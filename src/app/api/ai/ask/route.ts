import { getRole } from "@/lib/data/roles";
import { getProvider } from "@/lib/ai/provider";
import { json, rateLimited, readJson, str } from "@/lib/ai/guard";

export async function POST(req: Request) {
  const provider = await getProvider();
  if (!provider) return json(503, { error: "ai_unavailable" });
  if (rateLimited(req)) return json(429, { error: "rate_limited" });

  const body = await readJson(req);
  const roleId = str(body?.roleId, 64);
  const question = str(body?.question, 500);
  const role = roleId ? getRole(roleId) : undefined;
  if (!role || !question) return json(400, { error: "invalid_input" });

  try {
    const text = await provider.answerRoleQuestion({ role, question });
    return json(200, { text, provider: provider.name });
  } catch (e) {
    console.error("[ai/ask]", e);
    return json(502, { error: "ai_failed" });
  }
}
