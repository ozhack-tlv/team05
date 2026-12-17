import { json } from "@/lib/ai/guard";
import { currentUser } from "@/lib/server/auth";

export async function GET() {
  const user = await currentUser();
  return json(200, { user: user ? { email: user.email } : null });
}
