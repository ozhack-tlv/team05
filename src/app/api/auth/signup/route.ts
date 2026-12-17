import { json, readJson } from "@/lib/ai/guard";
import { clientIp, hashPassword, isSecure, newUserId, normalizeEmail, sameOrigin, startSession, tooMany, validPassword } from "@/lib/server/auth";
import { queries } from "@/lib/server/db";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json(403, { error: "forbidden" });
  if (tooMany(`signup:${clientIp(req)}`, 10, 60 * 60_000)) return json(429, { error: "rate_limited" });

  const body = await readJson(req);
  const email = normalizeEmail(body?.email);
  if (!email) return json(400, { error: "invalid_email" });
  if (!validPassword(body?.password)) return json(400, { error: "invalid_password" });
  if (await queries.userByEmail(email)) return json(409, { error: "email_taken" });

  const id = newUserId();
  await queries.insertUser({ id, email, password_hash: await hashPassword(body.password as string), created_at: new Date().toISOString() });
  await startSession(id, isSecure(req));
  return json(201, { user: { email } });
}
