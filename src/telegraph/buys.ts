import type { AskResult } from "./client";

// The Telegraph answers a quote check buys, one call each.
export const MINERS = {
  freight: { id: "6204", intent: "SHIP_RATE_ETA_GENERAL", endpoint: "/shiprate" },
  port: { id: "6204", intent: "LIVE_PORT_CONGESTION_GENERAL", endpoint: "/portcongestion" },
  vendor: { id: "4474", intent: "VENDOR_VERIFY_GENERAL", endpoint: "/vendor-verify" },
  dust: { id: "3005", intent: "AIR_QUALITY_INDEX_GENERAL", endpoint: "/query" },
} as const;
export type BuyKind = keyof typeof MINERS;

export type Bought<T> = {
  kind: BuyKind;
  intent: string;
  minerId: string;
  minerName?: string;
  ok: boolean;
  value?: T;
  text?: string;
  signalHash?: string;
  tx?: string;
  network?: string;
  costUsd?: number;
  error?: string;
};

type Ask = (minerId: string, body: Record<string, unknown>) => Promise<AskResult>;

const rec = (v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : undefined);

function envelope<T>(kind: BuyKind, r: AskResult, read: (result: Record<string, unknown>) => { value?: T; text?: string }): Bought<T> {
  const m = MINERS[kind];
  const body = rec(r.body);
  const receipt = rec(r.receipt);
  const base: Bought<T> = {
    kind, intent: m.intent, minerId: m.id, ok: false,
    minerName: typeof body?.miner_name === "string" ? body.miner_name : undefined,
    signalHash: typeof body?.signal_hash === "string" ? body.signal_hash : undefined,
    tx: typeof receipt?.transaction === "string" ? receipt.transaction : undefined,
    network: typeof receipt?.network === "string" ? receipt.network : undefined,
    costUsd: typeof body?.cost_usd === "number" ? body.cost_usd : undefined,
  };
  const result = rec(body?.result);
  if (r.status !== 200 || !result) return { ...base, error: `Answer status ${r.status}` };
  try {
    return { ...base, ok: true, ...read(result) };
  } catch (e) {
    return { ...base, error: e instanceof Error ? e.message : "Unreadable answer" };
  }
}

const leadingNumber = (s: unknown) => {
  const m = typeof s === "string" ? s.match(/-?\d[\d,]*(\.\d+)?/) : null;
  return m ? Number(m[0].replace(/,/g, "")) : NaN;
};

export async function buyFreight(ask: Ask, origin: string): Promise<Bought<number>> {
  const r = await ask(MINERS.freight.id, { method: "GET", endpoint: MINERS.freight.endpoint, payload: { query: `40ft container ocean freight rate in USD and transit time from ${origin} to Lagos Apapa, Nigeria, this month` } });
  return envelope(kind("freight"), r, (res) => {
    const text = String(res.answer ?? res.signal ?? "");
    const value = leadingNumber(text);
    if (!Number.isFinite(value) || value < 200 || value > 30000) throw new Error("No freight figure in the answer");
    return { value, text };
  });
}

export async function buyPortWait(ask: Ask): Promise<Bought<number>> {
  const r = await ask(MINERS.port.id, { method: "GET", endpoint: MINERS.port.endpoint, payload: { query: "Lagos Apapa port, Nigeria: current vessel waiting time in hours" } });
  return envelope(kind("port"), r, (res) => {
    const text = String(res.answer ?? res.signal ?? "");
    const value = leadingNumber(text);
    if (!Number.isFinite(value) || value < 0 || value > 2000) throw new Error("No waiting time in the answer");
    return { value, text };
  });
}

export type VendorCheck = { verdict: string; sanctionsHit: boolean; identityAmbiguous: boolean; legalName?: string };
export async function buyVendor(ask: Ask, supplier: string): Promise<Bought<VendorCheck>> {
  const r = await ask(MINERS.vendor.id, { method: "GET", endpoint: MINERS.vendor.endpoint, payload: { name: supplier } });
  return envelope(kind("vendor"), r, (res) => {
    const sanctions = rec(res.sanctions);
    const hit = sanctions?.match === true || sanctions?.matched === true || res.verdict === "Flagged";
    const value: VendorCheck = {
      verdict: String(res.verdict ?? (res.verified ? "Verified" : "Not found")),
      sanctionsHit: Boolean(hit),
      identityAmbiguous: res.identity_ambiguous === true,
      legalName: typeof res.legal_name === "string" ? res.legal_name : undefined,
    };
    return { value, text: typeof res.summary === "string" ? res.summary : undefined };
  });
}

export type DustReading = { peakDust: number; peakAod: number; peakPm10: number; hours: number };
export async function buyDust(ask: Ask, lat: number, lon: number): Promise<Bought<DustReading>> {
  const r = await ask(MINERS.dust.id, { method: "GET", endpoint: MINERS.dust.endpoint, payload: { latitude: lat.toFixed(1), longitude: lon.toFixed(1), hourly: "dust,pm10,aerosol_optical_depth", forecast_days: "2" } });
  return envelope(kind("dust"), r, (res) => {
    const h = rec(res.hourly);
    const series = (k: string) => (Array.isArray(h?.[k]) ? (h![k] as unknown[]).map(Number).filter(Number.isFinite) : []);
    const dust = series("dust"), aod = series("aerosol_optical_depth"), pm10 = series("pm10");
    if (!dust.length || !aod.length) throw new Error("No dust series in the answer");
    return { value: { peakDust: Math.max(...dust), peakAod: Math.max(...aod), peakPm10: pm10.length ? Math.max(...pm10) : NaN, hours: dust.length } };
  });
}

function kind(k: BuyKind): BuyKind { return k; }
