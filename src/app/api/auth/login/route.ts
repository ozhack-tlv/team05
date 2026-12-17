import { json, readJson } from "@/lib/ai/guard";
import { clientIp, hashPassword, isSecure, normalizeEmail, sameOrigin, startSession, tooMany, verifyPassword } from "@/lib/server/auth";
import { queries } from "@/lib/server/db";

// Computed once so unknown emails cost the same as wrong passwords (no timing oracle).
const dummyHash = hashPassword("pivot-dummy-password");

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json(403, { error: "forbidden" });
  const body = await readJson(req);
  const email = normalizeEmail(body?.email);
  const password = typeof body?.password === "string" && body.password.length <= 128 ? body.password : null;
  if (!email || !password) return json(400, { error: "invalid_credentials" });

  if (tooMany(`login:${clientIp(req)}`, 20, 15 * 60_000) || tooMany(`login:${email}`, 8, 15 * 60_000)) {
    return json(429, { error: "rate_limited" });
  }

  const user = await queries.userByEmail(email);
  const ok = await verifyPassword(password, user?.password_hash ?? (await dummyHash));
  if (!user || !ok) return json(401, { error: "invalid_credentials" });

  await startSession(user.id, isSecure(req));
  return json(200, { user: { email: user.email } });
}
