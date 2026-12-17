import { json, readJson } from "@/lib/ai/guard";
import { currentUser, sameOrigin } from "@/lib/server/auth";
import { queries } from "@/lib/server/db";
import { isValidState } from "@/lib/storage/repository";

const MAX_BYTES = 400_000;

export async function GET() {
  const user = await currentUser();
  if (!user) return json(401, { error: "unauthorized" });
  const row = await queries.getState(user.id);
  if (!row) return json(200, { state: null });
  try {
    return json(200, { state: JSON.parse(row.json), updatedAt: row.updated_at });
  } catch {
    return json(200, { state: null });
  }
}

export async function PUT(req: Request) {
  if (!sameOrigin(req)) return json(403, { error: "forbidden" });
  const user = await currentUser();
  if (!user) return json(401, { error: "unauthorized" });
  const body = await readJson(req, MAX_BYTES);
  if (!body || !isValidState(body.state)) return json(400, { error: "invalid_state" });
  const serialized = JSON.stringify(body.state);
  if (serialized.length > MAX_BYTES) return json(413, { error: "too_large" });
  await queries.putState(user.id, serialized);
  return json(200, { ok: true });
}
