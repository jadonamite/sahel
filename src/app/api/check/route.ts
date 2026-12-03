import { runCheck } from "../../../server/check";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Send the quote as JSON" }, { status: 400 }); }
  try {
    const check = await runCheck(body);
    return Response.json({ id: check.id }, { status: 201 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Check failed";
    return Response.json({ error: msg }, { status: /missing|invalid|choose|item|add|quantity|price|watts|unknown/i.test(msg) ? 400 : 503 });
  }
}
