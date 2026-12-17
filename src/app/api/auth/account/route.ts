import { json } from "@/lib/ai/guard";
import { currentUser, endSession, sameOrigin } from "@/lib/server/auth";
import { queries } from "@/lib/server/db";

/** Permanently deletes the account, its sessions and its saved progress. */
export async function DELETE(req: Request) {
  if (!sameOrigin(req)) return json(403, { error: "forbidden" });
  const user = await currentUser();
  if (!user) return json(401, { error: "unauthorized" });
  await queries.deleteUser(user.id); // sessions + app_state cascade
  await endSession();
  return json(200, { ok: true });
}
