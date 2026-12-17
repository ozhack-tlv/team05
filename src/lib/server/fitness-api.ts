import "server-only";
import { json } from "@/lib/ai/guard";
import { currentUser, sameOrigin, tooMany } from "@/lib/server/auth";

/** Resolves the signed-in user for a fitness endpoint, or the error response to return. */
export async function requireUser(req: Request, mutating: boolean): Promise<{ id: string } | Response> {
  if (mutating && !sameOrigin(req)) return json(403, { error: "forbidden" });
  const user = await currentUser();
  if (!user) return json(401, { error: "unauthorized" });
  if (tooMany(`fit:${user.id}`, 120, 60_000)) return json(429, { error: "rate_limited" });
  return { id: user.id };
}

export const text = (v: unknown, min: number, max: number): string | null => {
  if (typeof v !== "string") return null;
  const t = v.replace(/\s+/g, " ").trim();
  return t.length >= min && t.length <= max ? t : null;
};
export const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
