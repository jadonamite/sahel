import { dutyAnswer, TARIFF_LINES } from "../../../server/oracle";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/duty?hs=8541.43&fob_usd=1000&freight_usd=100  (no hs: the tariff lines served)
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  if (!params.get("hs")) return Response.json({ intent: "IMPORT_DUTY_NG", lines: TARIFF_LINES });
  const key = process.env.ORACLE_PRIVATE_KEY ?? process.env.AGENT_PRIVATE_KEY;
  if (!key || !/^0x[0-9a-f]{64}$/i.test(key)) return Response.json({ error: "Oracle key not configured" }, { status: 503 });
  try {
    return Response.json(await dutyAnswer(params, key as `0x${string}`), { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Bad request" }, { status: 400 });
  }
}
