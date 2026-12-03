import { neon } from "@neondatabase/serverless";
import { databaseUrl, paymentConfig } from "../config";
import { makeTelegraph } from "../telegraph/client";
import { buyDust, buyFreight, buyPortWait, buyVendor, type Bought } from "../telegraph/buys";
import { customsRate } from "../core/fx";
import { siteYield } from "../core/yield";
import { buildReport, validateQuote, type QuoteInput, type Report } from "../core/quote";
import { townById } from "../core/towns";
import { TOWN_CENTRES } from "../core/town-centres";

export type Check = { id: string; createdAt: string; input: QuoteInput; report: Report; buys: Bought<unknown>[]; townName: string };

const lagosDate = (d = new Date()) => new Date(d.getTime() + 3_600_000).toISOString().slice(0, 10);

export async function runCheck(raw: unknown): Promise<Check> {
  const input = validateQuote(raw);
  const town = townById(input.townId);
  const centre = TOWN_CENTRES[input.townId];
  if (!town || !centre) throw new Error("Choose a town from the list");
  const cfg = paymentConfig();
  const tg = makeTelegraph(cfg);
  const ask = (id: string, body: Record<string, unknown>) => tg.askMiner(id, body, "exact", cfg.maxPerCall);
  const safe = async <T,>(p: Promise<Bought<T>>, kind: Bought<T>["kind"]): Promise<Bought<T>> => {
    try { return await p; } catch (e) { return { kind, intent: "", minerId: "", ok: false, error: e instanceof Error ? e.message : "Purchase failed" }; }
  };
  const [fx, site, freight, port, vendor, dust] = await Promise.all([
    customsRate("USD", lagosDate()),
    siteYield(centre.lat, centre.lon),
    input.freightUsd === undefined ? safe(buyFreight(ask, "Shanghai, China"), "freight") : Promise.resolve(undefined),
    safe(buyPortWait(ask), "port"),
    safe(buyVendor(ask, input.supplier), "vendor"),
    safe(buyDust(ask, centre.lat, centre.lon), "dust"),
  ]);
  const freightUsd = input.freightUsd ?? (freight?.ok ? freight.value! : 3200);
  const report = buildReport(input, fx, site, freightUsd, input.freightUsd === undefined ? "telegraph" : "buyer");
  const buys = ([freight, port, vendor, dust] as (Bought<unknown> | undefined)[]).filter((b): b is Bought<unknown> => Boolean(b));
  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  const cost = buys.reduce((s, b) => s + (b.costUsd ?? 0), 0);
  const sql = neon(databaseUrl());
  await sql`insert into checks (id, town_id, supplier, input, report, buys, cost_usd) values (${id}, ${input.townId}, ${input.supplier}, ${JSON.stringify(input)}, ${JSON.stringify(report)}, ${JSON.stringify(buys)}, ${cost})`;
  return { id, createdAt: new Date().toISOString(), input, report, buys, townName: town.name };
}

export async function loadCheck(id: string): Promise<Check | undefined> {
  if (!/^[0-9a-f]{12}$/.test(id)) return undefined;
  const sql = neon(databaseUrl());
  const rows = await sql`select id, created_at, input, report, buys, town_id from checks where id = ${id}`;
  const r = rows[0];
  if (!r) return undefined;
  return { id: r.id, createdAt: new Date(r.created_at).toISOString(), input: r.input, report: r.report, buys: r.buys, townName: townById(r.town_id)?.name ?? r.town_id };
}
