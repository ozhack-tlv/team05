import { json } from "@/lib/ai/guard";
import { endSession, sameOrigin } from "@/lib/server/auth";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json(403, { error: "forbidden" });
  await endSession();
  return json(200, { ok: true });
}
