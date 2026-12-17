import { connection } from "next/server";
import { getProvider } from "@/lib/ai/provider";

export async function GET() {
  // Evaluate per request: availability depends on the runtime environment, not the build.
  await connection();
  const provider = await getProvider();
  return Response.json(
    { available: provider !== null, provider: provider?.name ?? null },
    { headers: { "Cache-Control": "no-store" } },
  );
}
